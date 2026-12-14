# -*- coding: utf-8 -*-
"""Rooms with real floor plans: a room is a set of floor cells (boxes, L and T shapes, bays, niches, cut corners,
caves) plus inner walls with doorways. Walls are derived from the floor: a wall cell right above floor shows its
lower face, the one above that its upper face, everything else that touches the room is wall top.

Furniture is placed through put(), which refuses anything that would stand on a walkway or cut a part of the room
off, so every layout stays walkable whatever the shape."""
import random
from pal import vnoise

VOID = 15
HANG = ('i_painting', 'i_board', 'i_poster', 'i_banner', 'i_clock', 'i_dart', 'i_window_curtain', 'i_map', 'i_starchart', 'i_notice', 'i_hoop',
        'i_scoreboard', 'i_toolwall', 'i_oars', 'i_net', 'i_mural', 'i_gatebars', 'i_torch_in', 'i_curtain', 'i_hang_', 'i_mapx', 'i_win_')
HANG2 = ('i_hang_', 'i_mapx')                               # second generation: drawn without the empty rows underneath, so they are hung higher
FLOORRUG = ('i_rug', 'i_mat', 'towel')
import w6_seating as _w6s, w6_home as _w6h
# The furniture sized to the figure (w6_seating, w6_home) stands in for every older piece it replaces: a room programme
# may go on naming the old piece, Room.nm() hands out its successor (with the successor's footprint).
REPL = dict(_w6s.REPLACE)
REPL.update(_w6h.REPLACE)
WINLIFT = _w6h.WALL                                         # new windows: px between the floor line and their lower edge
import os as _os, json as _json
# Cells of a room the game stands somebody or something on (taken from the game's sources as bare coordinates, see
# data/room_cells.json): no piece may stand there, whatever the room is furnished with. CUR: the room being built and
# whether it is mirrored at the end (None: either way).
RESERVED = _json.load(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'data', 'room_cells.json'), encoding='utf-8'))
CUR = {'rid': None, 'flip': False}
LOWRISE = 20                                                # a window may show above a piece that rises no higher than this over the floor line


_PF = []


def _PREVFINDS():
    if not _PF:
        import json as _j, os as _o
        f = _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), 'data', 'room_finds.json')
        _PF.append(_j.load(open(f, encoding='utf-8')) if _o.path.exists(f) else {})
    return _PF[0]


class Room:
    def __init__(s, w, h, mat, floor, SM, D, seed, windows=True):
        s.w, s.h, s.mat, s.floor, s.SM, s.D = w, h, mat, floor, SM, D
        s.F, s.fl, s.B, s.used, s.keep, s.hung = set(), {}, set(), set(), set(), set()
        s.stood = []                                        # pieces stood by put(): [index in objs, cells, solid]
        s.objs, s.Z = [], {}
        s.rnd = random.Random(seed * 7919 + 13)
        s.hh, s.sm = vnoise(200 + seed)
        s.windows = windows
        s.ex = None
        s.wallof = {}                                        # floor cell -> wall material of the wall above it (rooms of one house may differ)
        s.winstyle, s.winstep, s.winoff = None, 4, 2         # window sprites (w3_interior) instead of the one window tile
        s.top = {}                                           # blocked cell -> top pixel row of the piece standing on it
        s.resv = set()                                       # cells kept clear of every piece (RESERVED)
        s.O = set()                                          # cells any standing piece is on, seats included (the walkway avoids them)
        s.clear, s._lk, s._tk = set(), None, None            # doorways, corridors, forefield of the door (lanes()); caches
        s.fixed = set()                                      # cells whose piece ways() never takes out (a seat the game uses)
        s.winres, s.winwall = set(), set()                   # floor cells under a window kept for it (window_bay), and its wall cells
        s.strict = True                                      # put() keeps the walkways free (see lanes())
        s.clean = False                                      # put() stands a piece only where its picture clips no other (verify_clip.py), a few pixels off its cell if need be

    def reserve(s, rid, flip):
        for x, y in RESERVED.get(rid, ()):
            for f in ((False, True) if flip is None else (flip,)):
                s.resv.add((s.w - 1 - x if f else x, y))

    def nm(s, name):
        """The piece that is really placed: the figure-sized successor of an older piece, where there is one."""
        r = REPL.get(name)
        return r if r and r in s.SM else name

    def wallz(s, zone, mat):
        x0, y0, x1, y1 = s.Z[zone] if isinstance(zone, str) else zone
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.wallof[(x, y)] = mat

    # ── floor plan ──
    def carve(s, x0, y0, x1, y1, zone=None, floor=None):
        x0, y0, x1, y1 = max(1, x0), max(3, y0), min(s.w - 2, x1), min(s.h - 2, y1)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.F.add((x, y))
                if floor:
                    s.fl[(x, y)] = floor
        if zone:
            s.Z[zone] = (x0, y0, x1, y1)
        return (x0, y0, x1, y1)

    def fill(s, x0, y0, x1, y1):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.F.discard((x, y))

    def box(s):
        return s.carve(1, 3, s.w - 2, s.h - 2, 'main')

    def L(s, cw, ch, corner='tr'):
        s.carve(1, 3, s.w - 2, s.h - 2)
        if corner == 'tr':
            s.fill(s.w - 1 - cw, 3, s.w - 2, 2 + ch)
            s.Z['wing'] = (1, 3, s.w - 2 - cw, 2 + ch)
        else:
            s.fill(1, 3, cw, 2 + ch)
            s.Z['wing'] = (1 + cw, 3, s.w - 2, 2 + ch)
        s.Z['main'] = (1, 3 + ch, s.w - 2, s.h - 2)

    def alcove(s, aw, ad, ax=None):
        ax = (s.w - aw) // 2 if ax is None else ax
        s.carve(1, 3 + ad, s.w - 2, s.h - 2, 'main')
        s.carve(ax, 3, ax + aw - 1, 2 + ad, 'alc')

    def bays(s, n, depth=3, pier=1):
        s.carve(1, 3 + depth, s.w - 2, s.h - 2, 'main')
        W = s.w - 2
        bw = (W - (n - 1) * pier) // n
        x = 1 + (W - (n * bw + (n - 1) * pier)) // 2
        for i in range(n):
            s.carve(x, 3, x + bw - 1, 2 + depth, 'bay%d' % i)
            x += bw + pier

    def splitv(s, xs, dy, dh=2, floor_b=None):
        s.carve(1, 3, s.w - 2, s.h - 2)
        s.fill(xs, 3, xs, s.h - 2)
        for y in range(dy, dy + dh):
            s.F.add((xs, y))
            s.keep.update({(xs, y), (xs - 1, y), (xs + 1, y)})
        s.Z['a'] = (1, 3, xs - 1, s.h - 2)
        s.Z['b'] = (xs + 1, 3, s.w - 2, s.h - 2)
        if floor_b:
            for y in range(3, s.h - 1):
                for x in range(xs + 1, s.w - 1):
                    s.fl[(x, y)] = floor_b

    def splith(s, ys, dx, dw=2, floor_back=None):
        s.carve(1, 3, s.w - 2, s.h - 2)
        s.fill(1, ys, s.w - 2, ys + 2)
        for x in range(dx, dx + dw):
            for y in range(ys - 1, ys + 4):
                if ys <= y <= ys + 2:
                    s.F.add((x, y))
                s.keep.add((x, y))
        s.Z['back'] = (1, 3, s.w - 2, ys - 1)
        s.Z['front'] = (1, ys + 3, s.w - 2, s.h - 2)
        if floor_back:
            for y in range(3, ys):
                for x in range(1, s.w - 1):
                    s.fl[(x, y)] = floor_back

    def octagon(s, c):
        for y in range(3, s.h - 1):
            i = max(0, c - (y - 3), c - ((s.h - 2) - y))
            s.carve(1 + i, y, s.w - 2 - i, y)
        s.Z['main'] = (1, 3, s.w - 2, s.h - 2)
        s.Z['mid'] = (1 + c, 3, s.w - 2 - c, s.h - 2)

    def cross(s, cw, ct, cb):
        s.carve(1 + cw, 3, s.w - 2 - cw, s.h - 2, 'main')
        s.carve(1, 3 + ct, cw, s.h - 2 - cb, 'left')
        s.carve(s.w - 1 - cw, 3 + ct, s.w - 2, s.h - 2 - cb, 'right')

    def niches(s, nd, spans):
        """A box whose side walls open into niches nd deep over the given row spans."""
        s.carve(1 + nd, 3, s.w - 2 - nd, s.h - 2, 'main')
        for k, (ya, yb) in enumerate(spans):
            s.carve(1, ya, nd, yb, 'nl%d' % k)
            s.carve(s.w - 1 - nd, ya, s.w - 2, yb, 'nr%d' % k)

    def cave(s):
        cx, cy, rx, ry = s.w / 2, (s.h + 2) / 2, (s.w - 2) / 2, (s.h - 4) / 2
        for y in range(3, s.h - 1):
            for x in range(1, s.w - 1):
                dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if dx * dx + dy * dy < 0.62 + 0.55 * s.sm(x * 0.31, y * 0.31):
                    s.F.add((x, y))
        s.carve(s.w // 2 - 2, s.h - 5, s.w // 2 + 1, s.h - 2)
        s.Z['main'] = (1, 3, s.w - 2, s.h - 2)

    def wallh(s, y, x0, x1, doors=()):
        """An inner wall across rows y..y+2 from x0 to x1; every door is two cells wide starting at the given x."""
        s.fill(x0, y, x1, y + 2)
        for dx in doors:
            for x in (dx, dx + 1):
                for yy in range(y - 1, y + 4):
                    if y <= yy <= y + 2:
                        s.F.add((x, yy))
                    s.keep.add((x, yy))

    def wallv(s, x, y0, y1, doors=()):
        """An inner wall down column x; every door is two cells high starting at the given y."""
        s.fill(x, y0, x, y1)
        for dy in doors:
            for y in (dy, dy + 1):
                s.F.add((x, y))
                s.keep.update({(x, y), (x - 1, y), (x + 1, y)})

    def refloor(s, zone, floor):
        x0, y0, x1, y1 = zone
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.fl[(x, y)] = floor

    def over(s, name, tx, ty):
        """Stands a small piece on top of something already placed (a lamp on a stage)."""
        name = s.nm(name)
        if name in s.SM:
            s.objs.append((name, tx * 16 + 8, ty * 16 + 16))

    def seat(s, name, cells, d=None):
        for x, y in cells:
            s.put(s.v(name, d) if d else name, x, y, solid=False)

    def exit(s, want=None):
        want = s.w // 2 if want is None else want
        c = [x for x in range(2, s.w - 1) if (x, s.h - 2) in s.F and (x - 1, s.h - 2) in s.F]
        s.ex = min(c, key=lambda x: abs(x - want))
        for x in (s.ex - 1, s.ex):
            for y in range(s.h - 4, s.h - 1):
                s.keep.add((x, y))
        # keep only what the way out reaches
        seen = s._reach(set())
        s.F = seen
        if CUR['flip'] != 'later':
            s.reserve(CUR['rid'], CUR['flip'])

    def _reach(s, extra):
        st = (s.ex, s.h - 2)
        seen, q = {st}, [st]
        while q:
            x, y = q.pop()
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n in s.F and n not in seen and n not in s.B and n not in extra:
                    seen.add(n)
                    q.append(n)
        return seen

    # ── furniture ──
    def has(s, name):
        return s.nm(name) in s.SM

    def v(s, name, d):
        """The piece turned to face d ('e', 'w', 'n', 'se' ...), if it exists in that direction."""
        name = s.nm(name)
        return name + '_' + d if name and name + '_' + d in s.SM else name

    def pick(s, *names):
        for n in names:
            if s.nm(n) in s.SM:
                return s.nm(n)
        return None

    def cells(s, name, tx, ty):
        m = s.SM[s.nm(name)]
        fw, fd = max(1, m[4]), max(1, m[5])
        return [(x, y) for y in range(ty - fd + 1, ty + 1) for x in range(tx - (fw - 1) // 2, tx - (fw - 1) // 2 + fw)]

    def lanes(s):
        """The cells nothing may stand on or reach into: every doorway of an inner wall and every corridor (floor at
        most two cells wide that joins two parts of the room) with the cell before and behind it, and the two rows
        inside the outer door. Worked out from the floor plan, so it holds for every room however it was drawn."""
        key = (len(s.F), s.ex)
        if s._lk != key:
            s._lk = key
            s.clear = passages(s.F)
            if s.ex is not None:
                s.clear |= {(x, y) for x in (s.ex - 1, s.ex) for y in (s.h - 2, s.h - 3)} & s.F
            s._tk = None
        return s.clear

    def _lane_ok(s, cs):
        """With the cells cs taken as well: is every doorway, corridor and game cell that could be walked to from
        the door before still walked to, when seats and every other piece count as in the way?"""
        if s.ex is None:
            return True
        T = (s.lanes() | (s.resv & s.F)) - s.O - s.B
        if s._tk is None:
            s._tk = s._reach(s.O) & T
        return s._tk <= s._reach(s.O | set(cs))

    def _fits(s, name, x, yb, skip=None):
        """Does the piece, stood at (x, yb), clip no other piece and reach into no side wall - by verify_clip.py, on the room
        as it stands and as it stands mirrored (done(flip) decides later; the sprites are not mirrored)?"""
        import verify_clip as vc
        SP = vc.atlas_sprites(_SHEET, s.SM)
        if SP(name) is None:
            return True
        W16 = s.w * 16
        key = (len(s.F), id(s.F))
        if getattr(s, '_fk', None) != key:
            s._fk, s._Fm = key, set((s.w - 1 - cx, cy) for cx, cy in s.F)
        for flip in ((CUR['flip'],) if CUR.get('flip') in (True, False) else (False, True)):   # (a room whose side is settled: as it will stand)
            o = (name, W16 - x if flip else x, yb)
            if vc.in_wall(SP(name), o, s._Fm if flip else s.F):
                return False
            if s.ex is not None and vc.at_mat(SP(name), o[1] - s.SM[name][8], yb - s.SM[name][3], s.w - s.ex if flip else s.ex, s.h):
                return False                                 # nothing stands right beside the door mat
            for j, p in enumerate(s.objs):
                if j == skip or abs(p[2] - yb) > 100 or abs(p[1] - x) > 140 or SP(p[0]) is None:
                    continue
                q = (p[0], W16 - p[1] if flip else p[1], p[2])
                R, F = (q, o) if (q[2], q[1]) <= (o[2], o[1]) else (o, q)
                if vc.clip(SP, R, F):
                    return False
        return True

    def put(s, name, tx, ty, solid=True, loose=False, pull=0, reach=None, shift=None):
        """Stands a piece with its footprint's front row on (tx, ty). False if it does not fit there.
        A clean room (s.clean): the piece stands only where its picture clips no other and keeps its gap (verify_clip.py) -
        up to PUTOFF pixels beside the middle of its cells if that makes room; pull (-1, 1): as far to that side as it fits
        (a nightstand towards its bed); shift: exactly so many pixels beside it (the chairs of a table that was moved)."""
        name = s.nm(name)
        if name is None or name not in s.SM:
            return False
        m = s.SM[name]
        cs = s.cells(name, tx, ty)
        if any(c not in s.F or c in s.used or c in s.resv or (c in s.keep and solid) for c in cs):
            return False
        fw = max(1, m[4])
        x, yb = tx * 16 + (8 if fw % 2 else 16), ty * 16 + 16
        if solid and m[3] > LOWRISE and s.winres and s.winres & set(cs):
            return False                                     # the stretch of wall kept for the window (window_bay)
        clean = s.clean and not m[6] and _SHEET is not None
        if clean and s.ex is not None and any(c in ((s.ex - 2, s.h - 2), (s.ex + 1, s.h - 2)) for c in cs):
            return False                                     # nothing stands right beside the door mat
        if clean and ADRIFT.search(name) and not any(n_ not in s.F for cx, cy in cs for n_ in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1))) \
                and not any(BED_.search(s.objs[i][0]) and any(abs(cx - bx) + abs(cy - by) == 1 for cx, cy in cs for bx, by in bc) for i, bc, _so in s.stood):
            return False                                     # a chest, a trunk, a suitcase: at a wall or by a bed, never adrift in the room
        offs = [shift or 0]
        if clean and shift is None:
            r_ = PUTOFF if reach is None else reach
            offs = [pull * d for d in range(r_, -1, -1)] + [-pull * d for d in range(1, r_ + 1)] if pull else [0] + [d * sg for d in range(1, r_ + 1) for sg in (1, -1)]
        if s.strict and not m[6]:
            clear = s.lanes()
            if any(c in clear or c in s.keep for c in cs):
                return False
            if _ALPHA is not None:
                offs = [d for d in offs if not _reaches(s.SM, name, x + d, yb, clear)]
                if not offs:
                    return False
        if solid and not loose:
            free = len(s.F) - len(s.B) - len(cs)
            if len(s._reach(set(cs))) != free:
                return False
        if s.strict and not m[6] and not s._lane_ok(cs):
            return False
        if clean:
            d = next((d for d in offs if s._fits(name, x + d, yb)), None)
            if d is None:
                return False
            x += d
        s.objs.append((name, x, yb))
        s.stood.append([len(s.objs) - 1, tuple(cs), solid])
        s.used.update(cs)
        if not m[6]:
            s.O.update(cs)
            s._tk = None
        if solid:
            s.B.update(cs)
            for c in cs:
                s.top[c] = ty * 16 + 16 - m[3]
        return True

    def offset(s, i=-1):
        """Pixels the piece i stands beside the middle of its cells (Room.put in a clean room)"""
        n, x, y = s.objs[i]
        fw = max(1, s.SM[n][4])
        cs = next(e[1] for e in s.stood if e[0] == (i if i >= 0 else len(s.objs) + i))
        return x - (min(c[0] for c in cs) * 16 + fw * 8)

    def putl(s, name, xl, ty, **k):
        name = s.nm(name)
        if name not in s.SM:
            return False
        return s.put(name, xl + (max(1, s.SM[name][4]) - 1) // 2, ty, **k)

    def rug(s, name, tx, ty):
        name = s.nm(name)
        if name in s.SM and (tx, ty) in s.F:
            s.objs.append((name, tx * 16 + 8, ty * 16 + 16))

    def hang(s, name, x, y):
        """Hangs a flat piece on the wall face whose lower cell is (x, y)."""
        name = s.nm(name)
        if name not in s.SM or (x, y) in s.F or (x, y + 1) not in s.F:
            return False
        wd = (s.SM[name][2] + 15) // 16
        cols = range(x - (wd - 1) // 2, x - (wd - 1) // 2 + wd)
        if any((c, y) in s.hung or (c, y) in s.F or (c, y + 1) not in s.F for c in cols):
            return False
        if not name.startswith('i_win') and any((c, y) in s.winwall for c in cols):
            return False
        s.hung.update((c, y) for c in cols)
        s.objs.append((name, x * 16 + (8 if wd % 2 else 16), y * 16 + (16 - WINLIFT[name] if name in WINLIFT else 9 if name.startswith(HANG2) else 16)))
        return True

    def width(s, name):
        m = s.SM[s.nm(name)]
        return (m[2] + 15) // 16 if name.startswith(HANG) else max(1, m[4])

    def window_bay(s, zone, wd=2):
        """Keeps a stretch of the back wall of a zone for a window: nothing tall is stood under it, nothing hung on it.
        The stretch nearest the middle of the wall where a window can be (done() sets the window there)."""
        x0, y0, x1, y1 = s.Z[zone] if isinstance(zone, str) else zone
        ok = lambda c: (c, y0) in s.F and (c, y0 - 1) not in s.F and (c, y0 - 2) not in s.F and not any((c, yy) in s.F for yy in range(0, y0 - 2))
        cand = [x for x in range(x0 + 1, x1 - wd + 1) if all(ok(c) for c in range(x - 1, x + wd + 1))
                and not any((c, y0) in s.used or (c, y0) in s.winres for c in range(x - 1, x + wd + 1))]
        if not cand:
            return False
        x = min(cand, key=lambda x: (abs(x + wd / 2.0 - (x0 + x1 + 1) / 2.0), x))
        s.winres.update((c, y0) for c in range(x, x + wd))
        s.winwall.update((c, y0 - 1) for c in range(x - 1, x + wd + 1))
        return True

    def back(s, zone, names, y=None):
        """Spreads pieces along the back wall of a zone: wall pieces hang, furniture stands under the wall."""
        x0, y0, x1, y1 = s.Z[zone] if isinstance(zone, str) else zone
        y = y0 if y is None else y
        xs = [x for x in range(x0, x1 + 1) if (x, y) in s.F and (x, y - 1) not in s.F]
        names = [s.nm(n) for n in names if n and s.nm(n) in s.SM]
        if not xs or not names:
            return
        gap = [x for x in xs if (x, y) in s.winres]
        if gap:                                             # a window in this wall: the pieces go left and right of it, by the room there is
            la, lb = len([x for x in xs if x < gap[0]]), len([x for x in xs if x > gap[-1]])
            if la + lb == 0:
                return
            na = int(round(len(names) * la / float(la + lb)))
            if la:
                s.back((xs[0], y0, gap[0] - 1, y1), names[:na], y)
            if lb:
                s.back((gap[-1] + 1, y0, xs[-1], y1), names[na:], y)
            return
        span = xs[-1] - xs[0] + 1
        while names and sum(s.width(n) for n in names) > span:
            names.pop()
        # pieces of the figure's size are wider than their cells (22-24 px on one cell): two of them side by side get a cell between them
        over = lambda n: 0 if n.startswith(HANG) else max(0, (s.SM[n][2] - 16 * max(1, s.SM[n][4])) // 2)
        pads = lambda: [1 if over(a) + over(b) > 5 else 0 for a, b in zip(names, names[1:])]
        while len(names) > 1 and sum(s.width(n) for n in names) + sum(pads()) > span:
            names.pop()
        pad = pads() + [0]
        gap = (span - sum(s.width(n) for n in names) - sum(pad)) / (len(names) + 1.0)
        pos = xs[0] + gap
        for i, n in enumerate(names):
            xl = int(round(pos))
            wd = s.width(n)
            for d in (0, 1, -1):
                if n.startswith(HANG):
                    if s.hang(n, xl + d + (wd - 1) // 2, y - 1):
                        break
                elif s.putl(n, xl + d, y + max(1, s.SM[n][5]) - 1):
                    break
            pos += wd + pad[i] + gap

    def side(s, zone, lr, names, ya=None, yb=None):
        """Stands pieces along the left or right wall of a zone, top to bottom."""
        x0, y0, x1, y1 = s.Z[zone] if isinstance(zone, str) else zone
        ya, yb = (y0 + 1 if ya is None else ya), (y1 if yb is None else yb)
        names = [s.v(n, 'e' if lr == 'L' else 'w') for n in names if n and s.nm(n) in s.SM and not n.startswith(HANG)]
        if not names:
            return
        tot = sum(max(1, s.SM[n][5]) for n in names)
        gap = max(0.0, (yb - ya + 1 - tot) / (len(names) + 1.0))
        pos = ya + gap
        for n in names:
            fw, fd = max(1, s.SM[n][4]), max(1, s.SM[n][5])
            xl = x0 if lr == 'L' else x1 - fw + 1
            ty = int(round(pos)) + fd - 1
            for d in (0, 1, -1):
                if s.putl(n, xl, ty + d):
                    break
            pos += fd + gap

    def grid(s, zone, name, sx, sy, chair=None, mx=1, my=1, nx=99, ny=99):
        x0, y0, x1, y1 = s.Z[zone] if isinstance(zone, str) else zone
        name = s.nm(name)
        if name not in s.SM:
            return 0
        fw, fd = max(1, s.SM[name][4]), max(1, s.SM[name][5])
        cd = 1 if chair else 0
        chair = s.v(chair, 'n')                               # chairs in front of a table are seen from behind
        sy = max(sy, -(-(s.SM[name][3] * 2 // 3) // 16) + cd)   # rows far enough apart that a piece hides at most a third of the one behind it
        if _re.search(r'sofa|couch', name):                   # ... and sofas so that none stands in the one behind it (verify_clip)
            sy = max(sy, -(-(s.SM[name][3] + 2) // 16))
        nx = min(nx, max(0, (x1 - x0 + 1 - 2 * mx - fw) // sx + 1))
        ny = min(ny, max(0, (y1 - y0 + 1 - 2 * my - fd - cd) // sy + 1))
        ox = x0 + mx + ((x1 - x0 + 1 - 2 * mx) - ((nx - 1) * sx + fw)) // 2
        oy = y0 + my + ((y1 - y0 + 1 - 2 * my) - ((ny - 1) * sy + fd + cd)) // 2
        n = 0
        for j in range(ny):
            for i in range(nx):
                xl, ty = ox + i * sx, oy + j * sy + fd - 1
                if s.putl(name, xl, ty):
                    n += 1
                    if chair:
                        for k in range(fw):
                            if fw < 3 or k != 1:
                                s.put(chair, xl + k, ty + 1, solid=False)
        return n

    def corners(s, zone, names):
        x0, y0, x1, y1 = s.Z[zone] if isinstance(zone, str) else zone
        for n, (x, y) in zip(names, ((x0, y1), (x1, y1), (x0, y0), (x1, y0))):
            if n:
                s.put(n, x, y)

    def scatter(s, names, n):
        """Fills free spots along the walls with small pieces."""
        names = [s.nm(k) for k in names if s.nm(k) in s.SM]
        if not names:
            return
        c = [p for p in sorted(s.F) if p not in s.used and p not in s.keep and
             (((p[0] - 1, p[1]) not in s.F) or ((p[0] + 1, p[1]) not in s.F) or ((p[0], p[1] - 1) not in s.F))]
        s.rnd.shuffle(c)
        k = 0
        for x, y in c:
            if k >= n:
                break
            if any((x + dx, y + dy) in s.B for dx in (-1, 0, 1) for dy in (-1, 0, 1)) and s.rnd.random() < 0.6:
                continue
            nm = names[k % len(names)]
            if max(1, s.SM[nm][4]) == 1 and max(1, s.SM[nm][5]) == 1 and s.put(nm, x, y):
                k += 1

    def walls(s, names, n):
        """Hangs pieces on free wall faces."""
        names = [s.nm(k) for k in names if s.nm(k) in s.SM]
        c = [(x, y - 1) for (x, y) in sorted(s.F) if (x, y - 1) not in s.F and (x, y - 1) not in s.hung]
        s.rnd.shuffle(c)
        k = 0
        for x, y in c:
            if k >= n or not names:
                break
            if any((x + d, y) in s.hung for d in (-2, -1, 1, 2)):
                continue
            # not behind tall furniture
            if (x, y + 1) in s.B and (y + 1) * 16 - s.top.get((x, y + 1), -99) > LOWRISE - 8:
                continue
            if s.hang(names[k % len(names)], x, y):
                k += 1

    def water(s, x0, y0, x1, y1, tile='spring0'):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if (x, y) in s.F and (x, y) not in s.keep:
                    s.fl[(x, y)] = tile
                    s.B.add((x, y))
                    s.used.add((x, y))

    # ── result ──
    def apart(s):
        """Neighbours on one base line must not run into each other. Pieces of the figure's size are wider than their
        cells, so two of them on neighbouring cells overlap: they are moved apart by whole pixels (at most NUDGE each, not
        into a wall) until they share one column of outline at most; kitchen units that stand a few pixels apart are
        drawn together to the same joint. What still overlaps loses the lesser piece (a seat before furniture)."""
        if _ALPHA is None or not s.stood:
            return
        SM = s.SM
        P = []                                              # [index, name, x, y, cells, solid, x0 (as placed), lo, hi]
        for idx, cs, solid in s.stood:
            n, x, y = s.objs[idx]
            m = SM[n]
            if m[6]:
                continue
            cx0, cx1, cy = min(c[0] for c in cs), max(c[0] for c in cs), max(c[1] for c in cs)
            lo = -NUDGE if (cx0 - 1, cy) in s.F else min(0, cx0 * 16 - 3 - (x - m[8]))
            hi = NUDGE if (cx1 + 1, cy) in s.F else max(0, (cx1 + 1) * 16 + 3 - (x - m[8] + m[2]))
            if s.strict:                                    # never pushed into a doorway or a corridor
                cl = s.lanes()
                rows_ = range(cy - (m[3] - 1) // 16, cy + 1)
                if any((cx0 - 1, r_) in cl for r_ in rows_):
                    lo = 0
                if any((cx1 + 1, r_) in cl for r_ in rows_):
                    hi = 0
            P.append([idx, n, x, y, cs, solid, x, max(-NUDGE, lo), min(NUDGE, hi)])
        # the cells the game stands somebody or something on (s.resv) count as a piece one cell wide that never moves: the
        # neighbours keep out of them, and nothing small stands hidden right behind them
        SM = __import__('collections').ChainMap({'__resv': [0, 0, 16, 28, 1, 1, 0, 0, 8]}, SM)
        _PROF['__resv'] = [(0, 15)] * 28
        for k, (cx, cy) in enumerate(sorted(s.resv)):
            if (cx, cy) in s.F and (cx, cy) not in s.B:
                P.append([-1 - k, '__resv', cx * 16 + 8, cy * 16 + 16, ((cx, cy),), True, cx * 16 + 8, 0, 0])
        rows = {}
        for q in P:
            rows.setdefault(q[3], []).append(q)
        dead = set()
        def ov(a, b):                                       # also as it stands when the room is mirrored (done(flip): x -> w*16 - x,
            o1, o2 = overlap(SM, a[1], a[2], b[1], b[2], _prof2), overlap(SM, a[1], -a[2], b[1], -b[2], _prof2)   # sprites are not mirrored, odd widths shift by a pixel)
            if s.clean and CUR.get('flip') in (True, False):   # a clean room whose side is settled: as it will stand (Room._fits measured the same)
                return o2 if CUR['flip'] else o1
            return max(o1, o2)

        def run(a, b):                                      # two upright pieces of furniture on one base line: a wall of furniture
            import verify_clip as vc
            SP = vc.atlas_sprites(_SHEET, s.SM)
            return a[0] >= 0 and b[0] >= 0 and SP(a[1]) is not None and SP(b[1]) is not None and vc.is_run(SP(a[1]), SP(b[1]))

        def pairs(g):
            g = sorted((q for q in g if q[0] not in dead), key=lambda q: q[2])
            for i, a in enumerate(g):
                for b in g[i + 1:i + 4]:
                    if (a[0] < 0 or b[0] < 0) and (a[0] < 0 and b[0] < 0 or set(a[4]) & set(b[4])):
                        continue                            # two game cells, or the seat that stands on its game cell
                    if b[2] - SM[b[1]][8] < a[2] - SM[a[1]][8] + SM[a[1]][2] + 12:
                        yield a, b

        def shift(q, d):                                    # moves by up to d within its limits, returns what was moved
            nx = min(q[6] + q[8], max(q[6] + q[7], q[2] + d))
            mv = nx - q[2]; q[2] = nx
            return mv

        for g in rows.values():
            if len(g) < 2:
                continue
            for _ in range(40):
                moved = False
                for a, b in pairs(g):                       # a stands left of b
                    if _excused(a[1], b[1]):
                        continue
                    o = ov(a, b)
                    unit = bool(_UNIT.search(a[1]) and _UNIT.search(b[1]))
                    need = o + (-1 if a[0] < 0 or b[0] < 0 else 0 if unit or run(a, b) else 3 if BED_.search(a[1]) or BED_.search(b[1]) else 2)   # verify_clip: GAP, GAP_BED; a fitted run stands edge to edge
                    if need > 0 or (need < 0 and need >= -9 and unit):
                        da = need // 2 if need > 0 else -((-need) // 2)
                        got = -shift(a, -da) if da else 0
                        got += shift(b, need - got)
                        if got != need:
                            got += -shift(a, -(need - got))
                        moved = moved or got != 0
                if not moved:
                    break
            while True:                                     # what could not be parted: the lesser piece goes
                bad = [(a, b) for a, b in pairs(g) if not _excused(a[1], b[1]) and ov(a, b) > (1 if a[0] < 0 or b[0] < 0 else 0 if (_UNIT.search(a[1]) and _UNIT.search(b[1])) or run(a, b) else -2)]
                if not bad:
                    break
                a, b = bad[0]
                rank = lambda q: (q[0] < 0, q[5], len(q[4]), -q[0])   # seats first, then the smaller, then the later one (never a game cell)
                dead.add(min((a, b), key=rank)[0])
        hn = getattr(s, 'handn', None)                      # a room furnished by hand layers its pieces on purpose: there only
        if True:                                            # what was strewn in afterwards (index >= hn) is judged
            # a piece that hides more than a third of the one standing behind it: the lesser of the two goes
            rank2 = lambda q: (q[5], len(q[4]), SM[q[1]][2] * SM[q[1]][3], -q[0])
            for f in sorted(P, key=lambda q: -q[3]):
                for r in P:
                    if f[0] in dead:
                        break
                    if r[0] in dead or not 0 < f[3] - r[3] <= 64 or _excused(f[1], r[1]) or (_SEAT.search(f[1]) and _SEAT.search(r[1])):
                        continue
                    if r[0] < 0 or (f[0] < 0 and len(r[4]) > 1):
                        continue
                    if f[0] < 0:
                        if hidden(SM, f[1], f[2], f[3], r[1], r[2], r[3]) > 0.5:
                            dead.add(r[0])
                        continue
                    if hn is not None and f[0] < hn and r[0] < hn:
                        continue
                    if hidden(SM, f[1], f[2], f[3], r[1], r[2], r[3]) > 0.3:
                        dead.add(max(f[0], r[0]) if hn is not None else min((f, r), key=rank2)[0])
        P = [q for q in P if q[0] >= 0]
        for q in P:
            if q[0] in dead:
                if q[5]:
                    s.B.difference_update(q[4])
                    for c in q[4]:
                        s.top.pop(c, None)
                s.used.difference_update(q[4])
            elif q[2] != q[6]:
                s.objs[q[0]] = (q[1], q[2], q[3])
        s._drop(dead)
        s.parted = (sum(1 for q in P if q[0] not in dead and q[2] != q[6]), len(dead))

    def _drop(s, dead):
        """Takes the pieces with these indices out of the room (their cells are free again)."""
        if not dead:
            return
        new, k = {}, 0
        for i in range(len(s.objs)):
            if i not in dead:
                new[i] = k; k += 1
        st = []
        for idx, cs, solid in s.stood:
            if idx in dead:
                if solid:
                    s.B.difference_update(cs)
                    for c in cs:
                        s.top.pop(c, None)
                s.used.difference_update(cs)
                s.O.difference_update(cs)
            else:
                st.append([new[idx], cs, solid])
        s.stood = st
        s.objs[:] = [o for i, o in enumerate(s.objs) if i not in dead]
        hn = getattr(s, 'handn', None)
        if hn is not None:
            s.handn = hn - sum(1 for i in dead if i < hn)
        s._tk = None

    def ways(s, flip=False):
        """The walkways, judged on the pixels of the room as it will stand (mirrored or not): whatever reaches into a
        doorway, a corridor or the forefield of the door is taken out, and so is whatever stands between the door and
        a doorway, a part of the room or a cell the game uses - seats and plants count as in the way here, and a
        piece counts on every cell its lower part reaches into, not only on its footprint. Rugs are never in the way."""
        if _ALPHA is None or s.ex is None or not s.strict:
            return
        W = s.w
        mc = (lambda c: (W - 1 - c[0], c[1])) if flip else (lambda c: c)
        F = {mc(c) for c in s.F}
        clear = {mc(c) for c in s.lanes()}
        start = mc((s.ex - (1 if flip else 0), s.h - 2))
        T = clear | {mc(c) for c in s.resv & s.F} | {start}
        gone = set()
        for _ in range(60):
            own = {i: (cs, solid) for i, cs, solid in s.stood}
            objs = [(i, n, (W * 16 - x) if flip else x, y) for i, (n, x, y) in enumerate(s.objs) if i not in gone]
            pix, obst = _wege(s.SM, F, clear, objs)
            safe = {i for i, (cs, solid) in own.items() if s.fixed & set(cs)}
            pix -= safe
            if pix:
                gone |= pix
                continue
            wall = set()                                    # cells no piece can be blamed for: water, closed pockets
            pieces = {}
            for c in s.B:
                wall.add(mc(c))
            for i, (cs, solid) in own.items():
                if i in gone:
                    wall.difference_update(mc(c) for c in cs)
                    continue
                for c in cs:
                    if solid:
                        wall.discard(mc(c))
                    obst.setdefault(mc(c), set()).add(i)
            # cheapest way from the door to every target: a step onto a cell costs 1, plus 40 for every seat or small
            # piece standing there, 400 for solid furniture
            import heapq
            cost = lambda i: 400 if (own.get(i, ((), False))[1] or len(own.get(i, ((), 0))[0]) > 1) else 40
            dist, prev, hq = {start: 0}, {}, [(0, start)]
            while hq:
                d0, c = heapq.heappop(hq)
                if d0 > dist.get(c, 1e9):
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    n = (c[0] + dx, c[1] + dy)
                    if n not in F or n in wall:
                        continue
                    d1 = d0 + 1 + sum(cost(i) for i in obst.get(n, ()))
                    if d1 < dist.get(n, 1e9):
                        dist[n] = d1; prev[n] = c
                        heapq.heappush(hq, (d1, n))
            free = lambda c: c in dist and dist[c] < 40 and not obst.get(c)
            bad = []
            for t in T:
                if t in wall or t not in F:
                    continue
                if obst.get(t):                             # a seat on a game cell (set there on purpose): a neighbour is reached
                    if any(free((t[0] + dx, t[1] + dy)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                        continue
                    nb = [(dist[n], n) for n in ((t[0] + 1, t[1]), (t[0] - 1, t[1]), (t[0], t[1] + 1), (t[0], t[1] - 1)) if n in dist]
                    if nb:
                        bad.append(min(nb))
                    continue
                if t in dist and dist[t] >= 40:
                    bad.append((dist[t], t))
            if not bad:
                break
            _, c = min(bad)
            kill = set()
            while c != start:
                kill |= obst.get(c, set())
                c = prev[c]
            kill -= safe
            if not kill:
                break
            gone |= kill
        s.wayout = len(gone)
        WAYS[0] += len(gone)
        s._drop(gone)

    def hideouts(s, flip=False):
        """Where small things lie hidden in a house (s.nfinds of them): pieces one can rummage in - a chest, a drawer,
        a pile of books, a plant pot, under a bed - each with a free cell beside it that the walkways reach. Different
        kinds of hiding place and different parts of the house first. -> [(x, y, kind)], the cell of the piece."""
        n = getattr(s, 'nfinds', 0)
        if not n or s.ex is None:
            return []
        rr = random.Random(getattr(s, 'findseed', 0))
        over = set(s.O)                                     # with the cells the pieces reach into beside their footprint, either way round
        if _ALPHA is not None:
            for mir in (False, True):
                _, ob = _wege(s.SM, s.F, set(), [(i, n_, -x if mir else x, y) for i, (n_, x, y) in enumerate(s.objs)]) if not mir else \
                    _wege(s.SM, {(-1 - c[0], c[1]) for c in s.F}, set(), [(i, n_, -x, y) for i, (n_, x, y) in enumerate(s.objs)])
                over |= {(-1 - c[0], c[1]) if mir else c for c in ob}
        seen = s._reach(over)
        cand = []
        for idx, cs, solid in s.stood:
            nm = s.objs[idx][0]
            kind = next((k for k, pat in HIDE if pat.search(nm)), None)
            if not kind or s.SM[nm][6] or set(cs) & (s.resv | s.fixed):
                continue
            y1 = max(c[1] for c in cs)
            front = sorted(c for c in cs if c[1] == y1)
            acc = [((c[0], c[1] + 1), c) for c in front] + [((front[0][0] - 1, y1), front[0]), ((front[-1][0] + 1, y1), front[-1])]
            acc = [(a, c) for a, c in acc if a in seen and a not in over and a not in s.B]
            if acc:
                cand.append((kind, acc[0][1], idx))
        rr.shuffle(cand)
        # A house that was furnished before keeps its hiding places where the piece is still there (data/room_finds.json:
        # the places as first released - the saved game remembers them by number): same kind of place, at most two cells off.
        prev = _PREVFINDS().get(CUR.get('rid'), [])
        if prev:
            n = min(n, len(prev))                           # no more than the house had (the number of finds is settled)
        slots = [None] * n
        for i, (px, py, pk) in enumerate(prev[:n]):
            px = s.w - 1 - px if flip else px
            best = min([q for q in cand if q[0] == pk and not any(q[1] == o[1] for o in slots if o)] or [None],
                       key=lambda q: abs(q[1][0] - px) + abs(q[1][1] - py) if q else 99)
            if best and abs(best[1][0] - px) + abs(best[1][1] - py) <= 2:
                slots[i] = (best[0], best[1])
        zone = lambda c: next((i for i, (z, _) in enumerate(getattr(s, 'plan', [])) if z[0] <= c[0] <= z[2] and z[1] <= c[1] <= z[3]), -1)
        out, kinds, zones = [o for o in slots if o], {o[0] for o in slots if o}, set()
        for strict in (2, 1, 0):                            # new kind and new room, then new kind, then whatever is left
            for kind, c, idx in cand:
                if len(out) >= n or any(c == o[1] for o in out):
                    continue
                if (strict >= 1 and kind in kinds) or (strict == 2 and zone(c) in zones):
                    continue
                if any(abs(c[0] - o[1][0]) + abs(c[1] - o[1][1]) < 2 for o in out):
                    continue
                out.append((kind, c)); kinds.add(kind); zones.add(zone(c))
        new = [o for o in out if o not in slots]               # the kept ones stay at their number, new ones take the free numbers
        res = [o or (new.pop(0) if new else None) for o in slots]
        return [(c[0], c[1], kind) for kind, c in [o for o in res if o]]

    def _clear_for_window(s, face):
        """The new windows are two cells wide: where pictures took every stretch of wall, the pictures on the best
        stretch come down so that the room keeps a window (a room with windows before should not lose them all)."""
        if not (s.windows and s.winstyle) or any(n.startswith('i_win') for n, _, _ in s.objs):
            return
        wd = max((s.SM[s.nm(n)][2] + 15) // 16 for n in s.winstyle if s.nm(n) in s.SM) if any(s.nm(n) in s.SM for n in s.winstyle) else 0
        if not wd:
            return
        low = lambda c, y: (c, y + 2) not in s.B or (y + 2) * 16 - s.top.get((c, y + 2), -99) <= LOWRISE
        cand = []
        for (x, y), k in face.items():
            if k != 'top' or face.get((x - 1, y)) != 'top':
                continue
            cs = range(x, x + wd + 1)
            if all(face.get((c, y)) == 'top' and not any((c, yy) in s.F for yy in range(0, y)) for c in cs) and all(low(c, y) for c in range(x, x + wd)):
                cand.append((sum((c, y + 1) in s.hung for c in range(x - 1, x + wd + 1)), abs(x + wd / 2 - s.w / 2), x, y))
        if not cand or min(cand)[0] == 0:
            return
        _, _, x, y = min(cand)
        gone = {(c, y + 1) for c in range(x - 1, x + wd + 1)}
        keep = []
        for o in s.objs:
            m = s.SM[o[0]]
            cx0, cx1 = (o[1] - m[2] // 2) // 16, (o[1] + (m[2] - 1) // 2) // 16
            if max(1, m[4]) * max(1, m[5]) == 1 and m[4] == 0 and y * 16 < o[2] <= (y + 2) * 16 + 2 and any((c, y + 1) in gone for c in range(cx0, cx1 + 1)):
                continue
            keep.append(o)
        s.objs[:] = keep
        s.hung -= gone

    def _clips(s, k, flip):
        """Does piece k stand in another piece or in a wall (verify_clip.py, on the room as it will stand)?"""
        if _SHEET is None:
            return False
        import verify_clip as vc
        SP = vc.atlas_sprites(_SHEET, s.SM)
        W16 = s.w * 16
        fin = lambda o: (o[0], W16 - o[1] if flip else o[1], o[2])
        o = fin(s.objs[k])
        if SP(o[0]) is None:
            return False
        if vc.in_wall(SP(o[0]), o, set((s.w - 1 - x, y) for x, y in s.F) if flip else s.F):
            return True
        for j, p in enumerate(s.objs):
            if j == k or abs(p[2] - o[2]) > 96:
                continue
            q = fin(p)
            if abs(q[1] - o[1]) > 130 or SP(q[0]) is None:
                continue
            R, F = (o, q) if ((o[2], o[1]), k) <= ((q[2], q[1]), j) else (q, o)
            if vc.clip(SP, R, F):
                return True
        return False

    LOWMAX = 48   # (view) taller pieces are not drawn lower: they would stand in the floor

    def view(s, flip):
        """No piece hides a figure the game stands on one of the room's cells (data/room_cells.json; measured as
        verify_figures.py measures the built room, mirrored as the room will be). A piece standing in front of such a
        cell moves a row towards the viewer or behind the figure if there is room; otherwise a chair, a stool, a shelf or a cabinet goes.
        The seat a figure sits on stays (the game paints it over the legs: verify_figures.SEAT)."""
        if _ALPHA is None or not RESERVED.get(CUR['rid']):
            return
        import numpy as np
        import verify_figures as vf
        FW, FH, UP = vf.FW, vf.FH, vf.UP
        mx = lambda x: s.w * 16 - x if flip else x

        def hidden(cx, cy):
            wx, wy = cx * 16 + 8, cy * 16 + 12
            bx, by = wx - FW // 2, wy - FH + 1
            g = np.zeros((FH, FW), dtype=bool)
            who, seated = [], False
            for idx, cs, solid in s.stood:
                n, x, yb = s.objs[idx]
                m = s.SM[n]
                if m[6]:
                    continue
                x = mx(x)
                fw, fd = max(1, m[4]), max(1, m[5])
                xl, row = x // 16 - ((fw - 1) >> 1), (yb - 1) // 16
                if m[4] <= 2 and m[5] <= 1 and row == cy and xl <= cx < xl + fw and vf.SEATS.search(n):
                    seated = True                              # the game paints the figure over the seat of its cell (engine.js onSeat)
                    continue
                if row - fd < cy <= row and (cx < xl or cx >= xl + fw):   # engine.js beside()
                    continue
                front = yb if m[9] is None else yb - min(m[10], abs(wx - (x + m[9])))
                ox, oy = x - m[8], yb - m[3]
                if not front > wy or ox >= bx + FW or ox + m[2] <= bx or oy >= by + FH or oy + m[3] <= by:
                    continue
                ix0, iy0, ix1, iy1 = max(bx, ox), max(by, oy), min(bx + FW, ox + m[2]), min(by + FH, oy + m[3])
                part = _ALPHA[m[1] + iy0 - oy:m[1] + iy1 - oy, m[0] + ix0 - ox:m[0] + ix1 - ox]
                if part.any():
                    who.append((int((part & ~g[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx]).sum()), idx))
                    g[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx] |= part
            who.sort(reverse=True)
            return vf.passes(*vf.shares(g)), [i for k, i in who if k]

        def lower(idx, cx, cy):
            """Round 8: a low piece that has to stay where it is (a counter, a duel table, a shop's shelf of goods) is drawn up to
            half a cell lower, until the whole head of the figure behind it shows. Its cell stays the same."""
            name, x, yb = s.objs[idx]
            if s.SM[name][3] > s.LOWMAX:
                return False
            for d in range(1, 9):
                s.objs[idx] = (name, x, yb + d)
                if (hidden(cx, cy)[0] or idx not in hidden(cx, cy)[1]) and not s._clips(idx, flip):
                    VIEWED.append((CUR['rid'], name, 'drawn %d px lower' % d, (cx, cy)))
                    return True
            s.objs[idx] = (name, x, yb)
            return False

        for round_ in range(2):                              # (twice: what moved for a later cell may stand before an earlier one)
            for c in RESERVED.get(CUR['rid'], ()):
                cx, cy = c[0], c[1]
                for _ in range(6):
                    ok, who = hidden(cx, cy)
                    if ok or not who:
                        break
                    for idx in who:
                        ent = next(e for e in s.stood if e[0] == idx)
                        name, x, yb = s.objs[idx]
                        cs, solid = ent[1], ent[2]
                        if set(cs) & s.fixed:
                            if lower(idx, cx, cy):
                                break
                            continue
                        was = (name, x, yb, cs, solid, set(c_ for c_ in cs if c_ in s.B), {c_: s.top[c_] for c_ in cs if c_ in s.top})
                        tx, ty = min(c_[0] for c_ in cs) + (max(1, s.SM[name][4]) - 1) // 2, max(c_[1] for c_ in cs)
                        s._drop({idx})
                        strict, s.strict = s.strict, False
                        moved = False
                        spots_ = [(tx, ty + 1), (tx, cy - 1)]      # a row nearer; else behind the figure, who then stands before it
                        if len(cs) <= 2 and CUR.get('kind') != 'bungalow':   # (round 8) a small piece: any free place up to three cells off
                            spots_ += sorted(((fx_, fy_) for fx_, fy_ in s.F if (fx_, fy_) not in spots_ and abs(fx_ - tx) + abs(fy_ - ty) <= 3), key=lambda c_: (abs(c_[0] - tx) + abs(c_[1] - ty), c_))
                        if CUR.get('kind') == 'bungalow':          # the residents' things are never taken out: any free place in the room will do
                            spots_ += sorted(((fx_, fy_) for fx_, fy_ in s.F if (fx_, fy_) not in spots_), key=lambda c_: (abs(c_[0] - tx) + abs(c_[1] - ty), c_))
                        if len(cs) >= 3 and sum(1 for o_ in s.objs if o_[0] == name) >= 2 and CUR.get('kind') != 'bungalow':
                            spots_ = []                            # one of several rows of seats: moved, it would stand in the next row - it goes
                        for nx_, ny in spots_:
                            moved = s.put(name, nx_, ny, solid=solid, loose=True)
                            if moved and (len(s.objs) - 1 in hidden(cx, cy)[1] or len(s._reach(set())) != len(s.F) - len(s.B) or s._clips(len(s.objs) - 1, flip)):   # it hides the figure from there as well, shuts floor off or stands in another piece
                                s._drop({len(s.objs) - 1})
                                moved = False
                            if moved:
                                break
                        s.strict = strict
                        many = sum(1 for o_ in s.objs if o_[0] == name) >= (2 if len(cs) >= 3 else 3)          # (round 8) one of a row of the same pieces may go
                        if moved or (CUR.get('kind') != 'bungalow' and (_VIEW_DROP.search(name) or many or (len(cs) <= 2 and CUR.get('kind') in __import__('rooms2').KINDS))):   # in a house of the island a table gives way as well
                            VIEWED.append((CUR['rid'], name, 'moved' if moved else 'taken out', (cx, cy)))
                            break
                        s.objs.append((name, x, yb))             # a piece the room is known by: it stays; the cell has to move
                        s.stood.append([len(s.objs) - 1, cs, solid])
                        s.used.update(cs)
                        s.O.update(cs)
                        s.B.update(was[5])
                        s.top.update(was[6])
                        if lower(len(s.objs) - 1, cx, cy):
                            break
                    else:
                        break
                else:
                    ok, who = hidden(cx, cy)                     # moved about and still hidden: what hides it now is drawn lower
                    for idx in ([] if ok else who):
                        if lower(idx, cx, cy):
                            break
        # round 8, last: a cell still hidden after all that - what hides it is drawn lower; one of a row of the same pieces goes
        for c in RESERVED.get(CUR['rid'], ()):
            cx, cy = c[0], c[1]
            for _ in range(4):
                ok, who = hidden(cx, cy)
                if ok or not who:
                    break
                for idx in who:
                    name = s.objs[idx][0]
                    cs = next(e for e in s.stood if e[0] == idx)[1]
                    if lower(idx, cx, cy):
                        break
                    if sum(1 for o_ in s.objs if o_[0] == name) >= 3 and not (set(cs) & s.fixed) and CUR.get('kind') != 'bungalow':
                        s._drop({idx})
                        VIEWED.append((CUR['rid'], name, 'taken out (one of a row)', (cx, cy)))
                        break
                else:
                    VIEWED.append((CUR['rid'], s.objs[who[0]][0], 'LEFT in front', (cx, cy)))
                    if _os.environ.get('ROOMVIEW_DEBUG'):
                        print('room view left:', CUR['rid'], (cx, cy), [(s.objs[i_], s.SM[s.objs[i_][0]][2:6], bool(set(next(e for e in s.stood if e[0] == i_)[1]) & s.fixed)) for i_ in who])
                    break

    def under(s):
        """Round 8: no piece rises over the upper edge of the wall it stands against (verify_clip 'top': above the wall's
        face is its cap and the black outside). A piece a few pixels too tall is drawn that much lower - it stands a hand
        off the wall; its cell stays the same. Taller ones are a fault of the sprite (w6_home: pipes, towers)."""
        if _ALPHA is None:
            return
        for idx, cs, solid in s.stood:
            name, x, yb = s.objs[idx]
            m = s.SM[name]
            if m[6] or _re.search(r'hang_|win_|^i_painting|^i_notice', name):
                continue
            lim = None
            for cx, cy in cs:
                y = cy
                while (cx, y) in s.F:
                    y -= 1
                if y == cy or (cx, y - 1) in s.F or (cx, y - 2) in s.F:      # (a wall with a face of two rows: y - 1, y)
                    continue
                lim = (y - 1) * 16 if lim is None else max(lim, (y - 1) * 16)
            if lim is None:
                continue
            a = _ALPHA[m[1]:m[1] + m[3], m[0]:m[0] + m[2]]
            rows = a.any(axis=1)
            blank = int(rows.argmax()) if rows.any() else 0
            over = lim - (yb - m[3] + blank)
            if 0 < over <= 10:
                s.objs[idx] = (name, x, yb + over)

    def seat_round(s, flip):
        """Round 8: a round table never stands without a seat (verify_clip 'bare'). One the rules above left alone gets a
        stool of its wood before it, else beside or behind it - where that is free floor, closes no way and clips nothing.
        Where there is no room for a seat the table goes (unless the game uses its cells)."""
        import verify_clip as vc
        again = True
        while again:
            again = False
            for idx, cs, solid in list(s.stood):
                name = s.objs[idx][0]
                if not vc.ROUND.search(name):
                    continue
                near = set((c[0] + dx, c[1] + dy) for c in cs for dx in (-1, 0, 1) for dy in (-1, 0, 1)) - set(cs)
                if any(vc.SEAT.search(s.objs[i][0]) and set(c_) & near for i, c_, _s in s.stood):
                    continue
                wood = name.rsplit('_', 1)[-1]
                stool = next((n for n in ('i_ystool_' + wood, 'i_ystool_wood', 'i_stool') if n in s.SM), None)
                tx, ty = min(c[0] for c in cs), max(c[1] for c in cs)
                x1 = max(c[0] for c in cs)
                done = False
                for nx_, ny in ((tx, ty + 1), (x1, ty + 1), (tx - 1, ty), (x1 + 1, ty), (tx, ty - 1), (x1, ty - 1)) if stool else ():
                    if (nx_, ny) not in s.F or (nx_, ny) in s.used or not s.put(stool, nx_, ny, solid=False, loose=True):
                        continue
                    if len(s._reach(set())) != len(s.F) - len(s.B) or s._clips(len(s.objs) - 1, flip) or not vc.SEAT.search(s.objs[-1][0]):
                        s._drop({len(s.objs) - 1})
                        continue
                    done = True
                    break
                if not done and not (set(cs) & s.fixed) and not (near & s.resv):
                    s._drop({idx})
                    again = True
                    break

    def lone_out(s, flip):
        """Any room: a chair or stool with nothing to sit at (verify_clip.has_mate: no table, desk, counter or work piece,
        no row of seats) is taken out - unless the game seats somebody on it."""
        if _SHEET is None or not s.stood:
            return
        import verify_clip as vc
        SP = vc.atlas_sprites(_SHEET, s.SM)
        W16 = s.w * 16
        fin = (lambda o: (o[0], W16 - o[1], o[2])) if flip is True else (lambda o: o)
        for _ in range(8):
            recs = [(fin(o), SP(o[0])) for o in s.objs if SP(o[0]) is not None and not s.SM[o[0]][6]]
            lone = set()
            for idx, cs, solid in s.stood:
                n = s.objs[idx][0]
                if not vc.LONE.search(n) or vc.BIGSEAT.search(n) or set(cs) & (s.fixed | s.resv) or SP(n) is None:
                    continue
                o = fin(s.objs[idx])
                if not vc.has_mate(o, SP(n), [r_ for r_ in recs if r_[0] != o]):
                    lone.add(idx)
            if not lone:
                break
            s._drop(lone)

    def unclip(s, flip, move=True):
        """No two pieces stand in each other, none reaches into the wall beside it - by the rule and the pixels of
        verify_clip.py, on the room as it will stand (mirrored or not). In this order: a piece wider than its cells is
        pushed out of the side wall; of two pieces that clip, the lesser one (a seat before furniture, the smaller before
        the bigger; never a seat the game uses) is nudged sideways by up to NUDGE2 pixels, else stood on another free cell
        of the same kind of place (against the back wall if it stood there), else taken out. In a bungalow nothing is taken
        out (the residents' things): there the other piece gives way, or the pair is left for the build to report.
        Pieces set by hand (rooms3) are only nudged, and so is the furniture (two cells and more) of the rooms laid out
        piece by piece in this file. move=False: nudge or take out, never stand elsewhere."""
        if _SHEET is None or not s.stood:
            return
        import verify_clip as vc
        SP = vc.atlas_sprites(_SHEET, s.SM)
        W16 = s.w * 16
        fx = (lambda x: W16 - x) if flip else (lambda x: x)
        fin = lambda o: (o[0], fx(o[1]), o[2])
        Fl = set((s.w - 1 - x, y) for x, y in s.F) if flip else s.F
        key = lambda o: (o[2], o[1])
        personal = CUR.get('kind') == 'bungalow'
        import rooms2
        authored = CUR.get('kind') not in rooms2.KINDS         # a room of the Academy or the first town, laid out piece by piece: its furniture stays
        hn = getattr(s, 'handn', None)
        stuck = set()

        def hits(i, o=None):
            o = o or fin(s.objs[i])
            out = []
            if SP(o[0]) is None:
                return out
            for j, p in enumerate(s.objs):
                if j == i or abs(p[2] - o[2]) > 96:
                    continue
                q = fin(p)
                if abs(q[1] - o[1]) > 130 or SP(q[0]) is None:
                    continue
                R, F = (o, q) if (key(o), i) <= (key(q), j) else (q, o)
                c = vc.clip(SP, R, F)
                if c:
                    out.append(j)
            return out

        def wall(o):
            sp = SP(o[0])
            return None if sp is None else vc.in_wall(sp, o, Fl)

        exf = (s.w - s.ex) if flip else s.ex

        def mat(o):
            """the piece (as it will stand) on the strip beside the door mat"""
            sp = SP(o[0])
            return bool(s.ex is not None and sp is not None and not s.SM[o[0]][6] and vc.at_mat(sp, o[1] - sp['m'][8], o[2] - sp['m'][3], exf, s.h))

        def ent(i):
            return next((e for e in s.stood if e[0] == i), None)

        def nominal(e, name):
            fw = max(1, s.SM[name][4])
            cx0 = min(c[0] for c in e[1])
            return cx0 * 16 + (8 if fw % 2 else 16) + (fw - 1) // 2 * 16

        def nudge(i, depth=2, sign=0, avoid=()):
            """Moves piece i sideways to where it clips nothing; depth: so many neighbours in a row may be pushed along."""
            e = ent(i)
            if e is None or set(e[1]) & s.fixed:
                return False
            n, x, y = s.objs[i]
            x0 = nominal(e, n)
            cl = s.lanes() if s.strict else set()
            was = bool(cl) and _reaches(s.SM, n, x, y, cl)
            w = wall(fin(s.objs[i]))
            first = []
            if w:                                           # out of the wall first: exactly as far as it reaches in
                o = fin(s.objs[i])
                d = w[0] if w[1][0] * 16 < o[1] else -w[0]
                first = [-d if flip else d]
            mates = [j for j, cs_, so_ in s.stood if not so_ and j != i and _SEAT.search(s.objs[j][0]) and not set(cs_) & s.fixed
                     and any(abs(a_[0] - b_[0]) + abs(a_[1] - b_[1]) == 1 for a_ in cs_ for b_ in e[1])] if _TABLE.search(n) and not _SEAT.search(n) else []
            for d in first + [k * sg for k in range(1, NUDGE2 + 1) for sg in (1, -1)]:
                nx = x + d
                if (sign and d * sign < 0) or abs(nx - x0) > NUDGE2 + 2:
                    continue
                cand = (n, nx, y)
                if wall(fin(cand)) or mat(fin(cand)) or (cl and not was and _reaches(s.SM, n, nx, y, cl)):
                    continue
                if mates:                                   # a table takes its chairs along
                    snap = list(s.objs)
                    s.objs[i] = cand
                    for j in mates:
                        s.objs[j] = (s.objs[j][0], s.objs[j][1] + d, s.objs[j][2])
                    if not hits(i) and not any(hits(j) or wall(fin(s.objs[j])) or mat(fin(s.objs[j])) for j in mates):
                        return True
                    s.objs[:] = snap
                    continue
                H = hits(i, fin(cand))
                if not H:
                    s.objs[i] = cand
                    return True
                if not depth or any(j in avoid or ent(j) is None for j in H):
                    continue
                snap = list(s.objs)
                s.objs[i] = cand
                if all(nudge(j, depth - 1, 1 if s.objs[j][1] >= nx else -1, avoid + (i,)) for j in H) and not hits(i):
                    return True
                s.objs[:] = snap
            return False

        def outofwall(i):
            """The piece is pushed out of the wall whatever stands beside it (that gives way next) -> True if it has the room"""
            o = fin(s.objs[i])
            w = wall(o)
            d = w[0] if w[1][0] * 16 < o[1] else -w[0]
            cand = (o[0], s.objs[i][1] + (-d if flip else d), o[2])
            if wall(fin(cand)):
                return False
            s.objs[i] = cand
            return True

        def rest(i):
            """the piece's own state, to put it back"""
            e = ent(i)
            return (s.objs[i], tuple(e[1]), e[2], set(c for c in e[1] if c in s.B), {c: s.top[c] for c in e[1] if c in s.top})

        def back(st):
            o, cs, solid, b, top = st
            s.objs.append(o)
            s.stood.append([len(s.objs) - 1, cs, solid])
            s.used.update(cs)
            if not s.SM[o[0]][6]:
                s.O.update(cs)
            s.B.update(b)
            s.top.update(top)
            s._tk = None

        def elsewhere(i, near=False):
            """near: no further than two cells to the side and one row (the furniture of a room laid out by hand)"""
            e = ent(i)
            n, x, y = s.objs[i]
            if e is None or _SEAT.search(n) and not e[2]:
                return False
            cs, solid = e[1], e[2]
            tx, ty = min(c[0] for c in cs) + (max(1, s.SM[n][4]) - 1) // 2, max(c[1] for c in cs)
            top = min(c[1] for c in cs)
            atwall = any((c[0], top - 1) not in s.F for c in cs)
            st = rest(i)
            s._drop({i})
            cands = sorted(((abs(cx - tx) + 2 * abs(cy - ty), cx, cy) for cx, cy in s.F if (cx, cy) != (tx, ty) and abs(cx - tx) <= (2 if near else 5) and abs(cy - ty) <= (1 if near else 4)))
            for _, cx, cy in cands:
                if atwall != any((c[0], min(c_[1] for c_ in s.cells(n, cx, cy)) - 1) not in s.F for c in s.cells(n, cx, cy)):
                    continue
                if not s.put(n, cx, cy, solid=solid):
                    continue
                k = len(s.objs) - 1
                if wall(fin(s.objs[k])) or hits(k):
                    s._drop({k})
                    continue
                return True
            back(st)
            return None                                      # stands where it stood, as the last piece of the list

        def lesser(i, j):
            def rank(k):
                e = ent(k)
                if e is None:
                    return (9,)
                n = s.objs[k][0]
                return (bool(set(e[1]) & (s.fixed | s.resv)), hn is not None and k < hn, e[2], bool(BED_.search(n)), len(e[1]), s.SM[n][2] * s.SM[n][3], -k)
            return sorted((i, j), key=rank)

        def idx(o):
            return next((k for k in range(len(s.objs) - 1, -1, -1) if s.objs[k] == o and ent(k) is not None), None)

        def giveway(o):
            """nudged, stood elsewhere or taken out -> True"""
            k = idx(o)
            if k is None:
                return False
            if nudge(k):
                UNCLIP[0] += 1
                return True
            e = ent(k)
            if set(e[1]) & s.fixed:
                return False
            kept = (authored and hn is not None and k < hn) or (authored and len(e[1]) >= 2)   # set by hand: a cell or two aside at most, never out
            hand = authored and hn is not None and k < hn
            if move and (authored or personal) and (elsewhere(k, near=kept) or (kept and not hand and elsewhere(idx(o)))):   # furniture no hand has set may cross the room if it must
                                                             # (a house of the island: a piece that has no room where it was meant to stand goes - it means nothing elsewhere)
                UNCLIP[1] += 1
                UNLOG.append((CUR.get('rid'), 'elsewhere', o[0], s.objs[-1][1] // 16, (s.objs[-1][2] - 1) // 16))
                return True
            k = idx(o)
            if kept or personal or set(ent(k)[1]) & s.resv:
                return False
            s._drop({k})
            UNCLIP[2] += 1
            UNLOG.append((CUR.get('rid'), 'out', o[0], o[1] // 16, (o[2] - 1) // 16))
            return True

        for _ in range(400):
            bad = None
            for i in range(len(s.objs)):
                o = s.objs[i]
                if o in stuck or ent(i) is None:
                    continue
                h = [j for j in hits(i) if not (s.objs[j] in stuck and ent(j) is None)]
                if wall(fin(o)) or h or (mat(fin(o)) and ent(i) is not None and not set(ent(i)[1]) & s.fixed and not (hn is not None and i < hn)):
                    bad = (i, h)
                    break
            if bad is None:
                break
            i, h = bad
            two = [s.objs[k] for k in (lesser(i, h[0]) if h else [i])]
            if any(nudge(idx(o)) for o in two if idx(o) is not None):
                UNCLIP[0] += 1
                continue
            if wall(fin(s.objs[i])) and outofwall(i):         # the piece beside it gives way in the next round
                UNCLIP[0] += 1
                continue
            if not any(giveway(o) for o in two):
                stuck.update(two)
                if __import__('os').environ.get('MAPGEN_CLIP'):
                    print('unclip stuck:', CUR.get('rid'), two, [(ent(idx(o))[1], bool(set(ent(idx(o))[1]) & s.fixed), bool(set(ent(idx(o))[1]) & s.resv)) for o in two if idx(o) is not None], hn, authored)
        UNCLIP[3] += len(stuck)
        if stuck:
            LEFT.append((CUR.get('rid'), sorted(stuck)))

    def done(s, flip=False):
        w, h, D = s.w, s.h, s.D
        F = s.F
        deco = [[0] * w for _ in range(h)]
        block = [[True] * w for _ in range(h)]
        face = {}
        for y in range(h):
            for x in range(w):
                if (x, y) in F:
                    continue
                if (x, y + 1) in F:
                    face[(x, y)] = 'base'
                elif (x, y + 2) in F:
                    face[(x, y)] = 'top'
        s.apart()
        s.ways(flip)
        def lonely():                                        # a house: no chair or stool without a table, desk or bench beside it
            tab = set()
            for idx, cs, solid in s.stood:
                if solid and _TABLE.search(s.objs[idx][0]) or _re.search(r'bench|tside|yside|loom|potter|easel|lathe', s.objs[idx][0]):
                    tab.update(cs)
            lone = {idx for idx, cs, solid in s.stood if not solid and _re.search(r'chair|stool', s.objs[idx][0])
                    and not any((c[0] + dx, c[1] + dy) in tab for c in cs for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
            rock = [idx for idx, cs, solid in s.stood if _re.search(r'rocker|ystool|xstool', s.objs[idx][0]) and idx not in lone]
            lone |= set(i_ for i_ in rock if 'rocker' not in s.objs[i_][0] and not any((c[0] + dx, c[1] + dy) in tab for _i, cs, _s in s.stood if _i == i_ for c in cs for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))))
            lone |= set([i_ for i_ in rock if 'rocker' in s.objs[i_][0]][1:])   # one rocking chair to a house
            s._drop(lone)
        if getattr(s, 'lonely', False):
            lonely()
        s.unclip(flip)
        s.view(flip)
        s.under()
        s.unclip(flip, move=False)
        if getattr(s, 'lonely', False):                      # ... nor one whose table has just been taken out
            lonely()
        s.lone_out(flip)
        s.seat_round(flip)
        if CUR.get('kind') == 'bungalow':                    # every resident keeps a footlocker: one the rules above took out (it stood in the
            beds = sum(1 for o in s.objs if BED_.search(o[0]))   # way, or against a bed) comes back on the nearest free floor where it clips nothing
            have = sum(1 for o in s.objs if o[0] == s.nm('i_chest'))
            mid = (s.w // 2, 6)
            for cx_, cy_ in sorted(s.F, key=lambda c_: (abs(c_[1] - 3) * 2 + abs(c_[0] - mid[0]) * 0.1, c_)) if 0 < beds <= 3 else ():
                if have >= beds:
                    break
                if (cx_, cy_ - 1) in s.resv or (cx_, cy_ + 1) in s.resv or not s.put('i_chest', cx_, cy_):
                    continue
                if s._clips(len(s.objs) - 1, flip):
                    s._drop({len(s.objs) - 1})
                    continue
                have += 1
        finds = s.hideouts(flip)
        s._clear_for_window(face)
        wins, wcell = [], []
        for y in range(h):
            for x in range(w):
                p = (x, y)
                if p in F:
                    f = s.fl.get(p)
                    f = f or s.floor
                    nm = f if f in D else f + str(int(s.hh(x, y) * 2))
                    suf = ('s' if (x, y - 1) not in F else '') + ('l' if ((x + 1, y) if flip else (x - 1, y)) not in F else '')
                    deco[y][x] = D.get(nm + '_' + suf, D[nm]) if suf else D[nm]
                    block[y][x] = p in s.B
                elif p in face:
                    k = face[p]
                    wn = wd = None
                    if s.winstyle:                           # window sprites go where no tall piece stands in front, a few cells apart
                        wn = s.nm(s.winstyle[len(wins) % len(s.winstyle)])
                        wd = (s.SM[wn][2] + 15) // 16        # cells of wall a window takes (2, or 3 for bay and shop windows)
                        low = lambda c: (c, y + 2) not in s.B or (y + 2) * 16 - s.top.get((c, y + 2), -99) <= LOWRISE
                        wok = all(low(c) for c in range(x, x + wd)) and not any(wy == y and x - wx < max(s.winstep, pw + 1) for wx, wy, pw in wcell)
                    else:
                        wok = (x + s.winoff) % s.winstep == 0
                    win = (s.windows and k == 'top' and (s.winstyle or s.mat in ('plaster', 'white')) and wok and face.get((x - 1, y)) == 'top' and face.get((x + 1, y)) == 'top'
                           and not any((x + d, y + 1) in s.hung for d in (-1, 0, 1)) and not any((x, yy) in F for yy in range(0, y)))
                    mat = s.wallof.get((x, y + 1 if k == 'base' else y + 2), s.mat)
                    if win and s.winstyle:
                        if all(face.get((c, y)) == 'top' and (c, y + 1) not in s.hung and not any((c, yy) in F for yy in range(0, y)) for c in range(x + 1, x + wd + 1)):
                            wins.append((wn, x * 16 + wd * 8, y * 16 + 32 - WINLIFT.get(wn, 8)))
                            wcell.append((x, y, wd))
                        win = False
                    deco[y][x] = D['w_window'] if win else D['w_%s_%s' % (mat, k)]
                elif any((x + dx, y + dy) in F or (x + dx, y + dy) in face for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                    deco[y][x] = D['w_cap'] if (x, y + 1) in face or 'w_capm' not in D else D['w_capm']
        for x in (s.ex - 1, s.ex):
            deco[h - 1][x] = D['f_mat']
            block[h - 1][x] = False
        objs, ex = s.objs + wins, s.ex
        if flip:
            deco = [r[::-1] for r in deco]
            block = [r[::-1] for r in block]
            objs = [(n, w * 16 - x, y) for n, x, y in objs]
            ex = w - ex
        out = {'w': w, 'h': h, 'terr': [[VOID] * w for _ in range(h)], 'deco': deco, 'block': block, 'objs': objs, 'spawn': (ex, h - 2)}
        if finds:
            out['finds'] = [[w - 1 - x if flip else x, y, k] for x, y, k in finds]
        return out


BUDDY_SHELF = (18, 3, 12)   # Campus Store: left foot cell, row and width of the Buddy Deck shelf (academy/src/buddy-decks.js SHELF_*)
P4 = ['i_painting0', 'i_painting1', 'i_painting2', 'i_painting3']
POST = ['i_poster0', 'i_poster1', 'i_poster2', 'i_poster3']
# kind -> (wall material, floor)
STYLE = {
    'library': ('wood', 'f_wood'), 'hall': ('plaster', 'f_wood'), 'class': ('plaster', 'f_wood'), 'lab': ('white', 'f_check'), 'studio': ('stone', 'f_carpet_blue'),
    'dining': ('plaster', 'f_check'), 'lounge': ('plaster', 'f_wood'), 'council': ('wood', 'f_carpet_blue'), 'offices': ('plaster', 'f_wood'), 'office': ('wood', 'f_carpet_red'),
    'workshop': ('wood', 'f_wood'), 'clinic': ('white', 'f_check'), 'gym': ('wood', 'f_wood'), 'baths': ('white', 'f_check'), 'shop': ('plaster', 'f_wood'),
    'theatre': ('brick', 'f_carpet_red'), 'dorm': ('stone', 'f_carpet_blue'), 'manor': ('stone', 'f_wood'), 'kitchen': ('wood', 'f_wood'), 'cafe': ('plaster', 'f_check'),
    'bar': ('wood', 'f_wood'), 'arcade': ('brick', 'f_carpet_green'), 'storage': ('wood', 'f_stone'), 'inn': ('plaster', 'f_wood'), 'bungalow': ('wood', 'f_wood'),
    'towerroom': ('stone', 'f_stone'), 'lobby': ('white', 'f_check'), 'arena': ('stone', 'f_stone'), 'duelroom': ('white', 'f_check'), 'observatory': ('stone', 'f_stone'),
    'greenhouse': ('white', 'f_stone'), 'works': ('brick', 'f_stone'), 'vault': ('stone', 'f_stone'), 'cave': ('rockw', 'f_cave'), 'jobs': ('white', 'f_check'), 'ferrylounge': ('white', 'f_wood'),
    # the wider island (world_plan.py)
    'home': ('plaster', 'f_wood'), 'church': ('white', 'f_stone'), 'chapel': ('white', 'f_stone'), 'mill': ('stone', 'f_wood'),
}


# ── side profiles of the sprites (for Room.apart): set_sheet() is called once with the sheet the rooms are built for ──
NUDGE = 8
NUDGE2 = 8                                                  # px a piece may be moved off its cells by Room.unclip
PUTOFF = 7                                                  # px beside the middle of its cells Room.put may stand a piece in a clean room
ADRIFT = __import__('re').compile(r'(?<!tool)chest|trunk|suitcase')   # what never stands free in a room
LEFT, UNLOG = [], []                                        # Room.unclip: what it could not part; what it stood elsewhere or took out
UNCLIP = [0, 0, 0, 0]                                       # Room.unclip, all rooms of this run: nudged, stood elsewhere, taken out, left clipping
_ALPHA, _PROF, _SHEET = None, {}, None
BED_ = __import__('re').compile(r'bed|cot$')
_SEAT = __import__('re').compile(r'chair|stool|ybench|bench_in|ypew|ywing|yclub|armchair|ybean|xbean')
_TABLE = __import__('re').compile(r'table|round|ylong|ycloth|desk|duel|teacher|counter|piano|organ|ykcount|kitchen|workbench|sewing|loom|bar')
_UNIT = __import__('re').compile(r'i_ystove|i_ysink|i_ykcount|i_yfridge|i_yicebox|i_kitchen|i_xkcount')
_VIEW_DROP = __import__('re').compile(r'chair|stool|i_books|i_goods|i_cab_|shelf|crate|barrel|plant|i_ybean|i_xbean')   # what gives way before a figure cell (Room.view)
VIEWED = []                                                 # (room, piece, what happened, figure cell) of Room.view, all rooms of this run
PARTED = [0, 0]                                             # pieces moved, pieces taken out (all rooms of this run)


def set_sheet(sheet):
    """sheet: the object sheet (pal.Img or a PIL image) whose sprites the ometa rows point into."""
    global _ALPHA, _SHEET
    _SHEET = sheet
    import numpy as np
    im = getattr(sheet, 'im', sheet)
    _ALPHA = np.array(im.convert('RGBA'))[:, :, 3] > 40
    _PROF.clear()
    _PROF2.clear()


def _prof(SM, name):
    """Per pixel row, counted from the base line upwards: (leftmost, rightmost) opaque column, or None."""
    if name not in _PROF:
        sx, sy, w, h = SM[name][:4]
        a = _ALPHA[sy:sy + h, sx:sx + w]
        out = []
        for r in range(h - 1, -1, -1):
            xs = a[r].nonzero()[0]
            out.append((int(xs[0]), int(xs[-1])) if len(xs) else None)
        _PROF[name] = out
    return _PROF[name]


_PROF2 = {}


def _prof2(SM, name):
    """_prof() of the solid picture: without the shadow the piece casts (verify_clip measures the same pixels)."""
    if name not in _PROF2:
        import verify_clip as vc
        sp = vc.atlas_sprites(_SHEET, SM)(name) if name in SM and not name.startswith('__') else None
        if sp is None:
            return _prof(SM, name)
        out = []
        for r in range(sp['S'].shape[0] - 1, -1, -1):
            xs = sp['S'][r].nonzero()[0]
            out.append((int(xs[0]), int(xs[-1])) if len(xs) else None)
        _PROF2[name] = out
    return _PROF2[name]


def overlap(SM, a, ax, b, bx, prof=None):
    """Pixel columns two sprites on one base line share at their widest overlap (0 or less: they do not touch; the
    value is then minus the gap)."""
    prof = prof or _prof
    pa, pb = prof(SM, a), prof(SM, b)
    la, lb = ax - SM[a][8], bx - SM[b][8]
    best, x0, x1 = -99, None, None
    for ra, rb in zip(pa, pb):
        if ra and rb:
            l, r = max(la + ra[0], lb + rb[0]), min(la + ra[1], lb + rb[1])
            best = max(best, r - l + 1)
            if r >= l:
                x0, x1 = (l, r) if x0 is None else (min(x0, l), max(x1, r))
    return best if x0 is None else x1 - x0 + 1              # all columns in which the two touch somewhere


BANDS = (0, 8, 16, 24, 32, 48, 999)                        # pixel rows above the base line, for side_bands()


def side_bands(SM, name):
    """The side profile in six bands of height (BANDS): [l0, r0, l1, r1, ...], leftmost and rightmost opaque column of the
    sprite in each band, -1 -1 where the band is empty. For the room builder in the game (room-builder.js, apart())."""
    pr = _prof(SM, name)
    out = []
    for b0, b1 in zip(BANDS, BANDS[1:]):
        rows = [r for r in pr[b0:b1] if r]
        out += [min(r[0] for r in rows), max(r[1] for r in rows)] if rows else [-1, -1]
    return out


def hidden(SM, f, fx, fy, r, rx, ry):
    """Share of the rear sprite r (base line ry) that the front sprite f (base line fy > ry) covers, by row extents."""
    pf, pr = _prof(SM, f), _prof(SM, r)
    lf, lr = fx - SM[f][8], rx - SM[r][8]
    d = fy - ry
    tot = hid = 0
    for i, rr in enumerate(pr):
        if not rr:
            continue
        tot += rr[1] - rr[0] + 1
        ff = pf[i + d] if i + d < len(pf) else None
        if ff:
            hid += max(0, min(lf + ff[1], lr + rr[1]) - max(lf + ff[0], lr + rr[0]) + 1)
    return hid / float(max(1, tot))


_re = __import__('re')
# hiding places in a house: (kind, pieces by name). The kind tells the game what to say and what tends to lie there.
HIDE = [('chest', _re.compile(r'chest|trunk|suitcase|toolchest')), ('drawer', _re.compile(r'dresser|vanity|yside|tside|filing|apothecary|ynarrow|narrow|desk|typing')),
        ('bed', _re.compile(r'bed|cot|cradle')), ('books', _re.compile(r'bookpile|books|lowshelf|yshelf')), ('plant', _re.compile(r'plant|flowers|vase')),
        ('seat', _re.compile(r'sofa|yarm|armchair|ywing|rocker|bean')), ('kitchen', _re.compile(r'cupboard|pantry|kcount|ykcount|fridge|icebox|churn')),
        ('wardrobe', _re.compile(r'wardrobe|hatstand|laundry|shoes')), ('store', _re.compile(r'barrel|sack|crate|basket|bucket'))]
WAYS = [0]                                                  # pieces taken out of walkways (all rooms of this run)
INTR, TOL = 5, 2                                            # px a piece's lower part must reach into a cell to be in the way there; px allowed in a doorway


def passages(F):
    """Doorways and corridors of a floor plan: strips of floor at most two cells wide (or high) that join two parts of
    the room, each with the floor cells before and behind it."""
    def run(c, dx, dy):
        n = 1
        for sg in (1, -1):
            x, y = c[0] + sg * dx, c[1] + sg * dy
            while (x, y) in F:
                n += 1; x += sg * dx; y += sg * dy
        return n

    def comps(S):
        S, out = set(S), []
        while S:
            st = [S.pop()]; c = set(st)
            while st:
                x, y = st.pop()
                for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if n in S:
                        S.discard(n); c.add(n); st.append(n)
            out.append(c)
        return out
    nar = {c for c in F if run(c, 1, 0) <= 2 or run(c, 0, 1) <= 2}
    clear = set()
    for comp in comps(nar):
        rest = F - comp
        nb = {(x + dx, y + dy) for x, y in comp for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))} & rest
        if len(nb) >= 2 and len([c for c in comps(rest) if c & nb]) >= 2:
            clear |= comp | nb
    return clear


def _box(SM, name):
    """(leftmost, rightmost opaque column, height in rows) of a sprite."""
    pr = _prof(SM, name)
    rows = [r for r in pr if r]
    top = max(i for i, r in enumerate(pr) if r) + 1 if rows else 0
    return (min(r[0] for r in rows), max(r[1] for r in rows), top) if rows else (0, 0, 0)


def _reaches(SM, name, x, yb, clear):
    """Would the sprite standing at (x, yb) reach into one of the clear cells (as placed or mirrored)?"""
    l, r, top = _box(SM, name)
    ax = SM[name][8]
    X0, X1 = min(x - ax + l, x + ax - r), max(x - ax + r, x + ax - l)
    Y0, Y1 = yb - top, yb - 1
    for cy in range(Y0 // 16, Y1 // 16 + 1):
        for cx in range(X0 // 16, X1 // 16 + 1):
            if (cx, cy) in clear and min(X1, cx * 16 + 15) - max(X0, cx * 16) + 1 > TOL and min(Y1, cy * 16 + 15) - max(Y0, cy * 16) + 1 > TOL:
                return True
    return False


def _wege(SM, F, clear, objs):
    """objs: [(index, name, x, yb)]. -> (indices of the pieces with pixels in a clear cell, {cell: indices of the
    pieces whose lower part reaches INTR px or more into it})."""
    pix, obst = set(), {}
    for i, n, x, yb in objs:
        m = SM[n]
        if m[6]:
            continue
        sx, sy, w, h = m[:4]
        a = _ALPHA[sy:sy + h, sx:sx + w]
        xl, yt = x - m[8], yb - h
        onfloor = (x // 16, (yb - 1) // 16) in F
        band = yb - 16 * max(1, m[5])
        for cy in range(yt // 16, (yb - 1) // 16 + 1):
            for cx in range(xl // 16, (xl + w - 1) // 16 + 1):
                c = (cx, cy)
                if c not in F:
                    continue
                sub = a[max(0, cy * 16 - yt):max(0, cy * 16 + 16 - yt), max(0, cx * 16 - xl):max(0, cx * 16 + 16 - xl)]
                if not sub.size or not sub.any():
                    continue
                cols = int(sub.any(axis=0).sum())
                if c in clear and cols > TOL and int(sub.any(axis=1).sum()) > TOL:
                    pix.add(i)
                if onfloor:
                    r0 = max(0, band - max(yt, cy * 16))
                    if cy * 16 + 16 > band and int(sub[r0:].any(axis=0).sum()) >= INTR:
                        obst.setdefault(c, set()).add(i)
    return pix, obst


def _excused(a, b):
    return bool((_SEAT.search(a) and _TABLE.search(b)) or (_SEAT.search(b) and _TABLE.search(a)))


def build_room(kind, name, SM, D, seed=0, rid=None):
    import rooms2
    rid = rid or '%s#%d' % (name, seed)
    # a bungalow is mirrored by its number: the cells the game stands somebody on are kept on the side they will lie on. (They
    # used to be kept on both sides; in Bungalow 2 that pushed the row of beds together and one of them before the window.)
    CUR.update(rid=rid, kind=kind, flip=((seed // 4) % 2 == 1) if kind == 'bungalow' else False)
    if kind == 'salon':                                      # Sal's Barbershop: authored by hand (w5_salon.py)
        import w5_salon
        return w5_salon.room(name, rid, SM, D, seed)
    if kind in rooms2.KINDS:                                 # the houses and trades of the wider island: rooms2.py
        return rooms2.build(kind, name, rid, SM, D, seed)
    mat, floor = STYLE[kind]
    v = seed % 4
    flip = False

    def mk(w, h, windows=True, mat_=None, floor_=None):
        return Room(w, h, mat_ or mat, floor_ or floor, SM, D, seed, windows)

    if kind == 'library':
        # reading room with three shelf bays, long tables, the stairs to the galleries; the card archive behind an inner wall
        R = mk(31, 17)
        R.carve(1, 6, 22, 15, 'main')
        for i, x in enumerate((2, 9, 16)):
            R.carve(x, 3, x + 5, 5, 'bay%d' % i)
        R.carve(23, 3, 29, 15)
        R.wallv(23, 3, 15, doors=[6])
        arch = R.Z['arch'] = (24, 3, 29, 15)
        R.refloor(arch, 'f_stone')
        R.exit(12)
        R.back('bay0', ['i_books'] * 3)
        R.putl('i_stairs', 9, 4)
        R.back((11, 3, 14, 5), ['i_books', 'i_goods'])
        R.back('bay2', ['i_goods'] * 3)                     # the binder shelves
        R.put('i_lowshelf', 2, 5)
        R.put('i_globe', 21, 5)
        m = R.Z['main']
        R.fill(6, 9, 6, 11)
        R.fill(17, 9, 17, 11)                               # two free-standing wall blocks between the stacks
        R.grid((1, 8, 5, m[3]), 'i_books', 3, 3, mx=0, my=1)
        R.grid((18, 8, 22, m[3]), 'i_goods', 3, 3, mx=0, my=1)
        for y in (8, 11):                                   # two long reading tables
            R.putl('i_table', 9, y)
            R.putl('i_table', 11, y)
            R.putl('i_table', 13, y)
            R.seat('i_chair', [(x, y + 1) for x in range(9, 15)], 'n')
        R.put('i_floorlamp', 8, 8)
        R.put('i_floorlamp', 15, 11)
        R.putl('i_desk', R.ex + 2, m[3] - 1)
        R.put('i_filing', R.ex + 4, m[3] - 1)
        R.put('i_armchair_red', R.ex - 4, m[3])
        R.rug('i_rug_red', R.ex, m[3] - 1)
        R.corners('main', ['i_plant', None])
        # archive: flat drawers, glass cases, the framed sheet, the dehumidifier
        R.back(arch, ['i_drawers', 'i_drawers', 'i_painting0', 'i_drawers', 'i_drawers'])
        R.putl('i_cardcase', 26, 8)
        R.putl('i_curio', 26, 11)
        R.putl('i_cardcase', 26, 13)
        R.side(arch, 'R', ['i_drawers', 'i_cardcase', 'i_drawers'], 6, 13)
        R.side(arch, 'L', ['i_drawers', 'i_drawers'], 10, 14)
        R.put('i_cooler', 29, 15)
        R.walls(['i_map', 'i_clock', 'i_notice'], 3)
    elif kind == 'hall':
        # amphitheatre: the pit with the demonstration board at the back, rows of benches widening and rising towards the doors
        R = mk(24, 17)
        R.carve(7, 3, 16, 8, 'pit')
        R.carve(4, 9, 19, 10)
        R.carve(1, 11, 22, 15)
        R.Z['main'] = (1, 11, 22, 15)
        R.exit(12)
        R.hang('i_board', 9, 2)
        R.hang('i_board', 13, 2)
        R.put('i_dais', 11, 6) or R.putl('i_duel', 11, 5)
        R.put('i_lectern', 16, 5)
        R.put('i_deskpc', 7, 4)
        pw = R.v('i_pew', 'n')
        for y, xs in ((8, (8, 13)), (10, (5, 8, 13, 16)), (12, (2, 5, 8, 13, 16, 19)), (14, (2, 5, 16, 19))):
            for x in xs:
                R.putl(pw, x, y)
        for x, y in ((5, 8), (18, 8), (2, 10), (21, 10)):   # framed final boards on the stepped walls
            R.hang(P4[(x + y) % 4], x, y)
        R.hang('i_clock', 3, 10)
        R.hang('i_banner_blue', 7, 2)
        R.hang('i_banner_red', 16, 2)
    elif kind == 'class':
        R = mk(19, 14)
        R.L(5, 4, 'tr')
        R.exit()
        for x in (2, 6, 10):                                # the wall-length blackboard
            R.hang('i_board', x, 2)
        R.put('i_lectern', 3, 4)
        R.put('i_tripod', 9, 4)                             # the projector
        R.grid((1, 6, 16, 12), 'i_duel', 4, 2, chair='i_chair', mx=1, my=0)
        R.putl('i_lowshelf', 16, 7)                         # the shelf of rulebooks
        R.put('i_plant', 17, 12)
        R.put('i_plant', 1, 12)
    elif kind == 'lab':
        # one long loft: pinboards, drawer wall, printer and cutter along the back, playtest tables along the front
        R = mk(25, 12)
        R.box()
        R.exit(12)
        for x in (1, 3, 5):
            R.hang('i_notice', x, 2)
        for x in range(8, 14):
            R.put('i_drawers', x, 3)
        R.putl('i_press', 15, 4)                            # wide-format printer
        R.putl('i_workbench', 19, 3)                        # cutter bench
        R.put('i_microscope', 22, 3)
        R.hang('i_poster2', 23, 2)
        for x in (2, 6, 15, 19):
            R.putl('i_table', x, 8)
            R.seat('i_chair', [(x, 9), (x + 1, 9)], 'n')
            R.seat('i_chair', [(x, 7), (x + 1, 7)])
        R.put('i_floorlamp', 1, 10)
        R.put('i_easel', 1, 5)
        R.rug('towel_blue', 23, 10)                         # the sleeping bag in the corner
        R.put('i_paper', 23, 8)
        R.put('i_paper', 10, 9)
    elif kind == 'studio':
        R = mk(20, 13, windows=False)
        R.splitv(13, 7, 2, floor_b='f_stone')
        R.exit(10)
        for x in (2, 5, 8):                                 # wall of monitors
            R.putl('i_tv', x, 3)
        R.put('i_spot', 1, 3)
        R.put('i_spot', 12, 3)
        R.putl('i_desk', 5, 6)                              # two-seat casters' desk
        R.seat('i_chair', [(5, 5), (6, 5)])
        for x in (3, 6, 9):
            R.put('i_tripod', x, 8)                         # three cameras
        R.seat('i_chair', [(x, 10) for x in range(2, 7)], 'n')
        R.seat('i_chair', [(x, 11) for x in range(2, 7)], 'n')
        R.back('b', ['i_shelf_metal', 'i_shelf_metal'])     # tape wall
        R.side('b', 'R', ['i_console', 'i_console'], 6, 9)  # mixing desk behind the glass
        R.seat('i_chair', [(17, 7)], 'e')
        R.putl('i_deskpc', 14, 11)                          # replay booth
        R.seat('i_chair', [(15, 10)])
        R.walls(POST, 2)
    elif kind == 'dining':
        import rooms3
        R = rooms3.mess(mk)
    elif kind == 'lounge':
        R = mk(23, 15)
        R.niches(3, [(5, 8), (12, 13)])
        R.exit()
        R.back('main', ['i_cab_purple', 'i_cab_teal', 'i_backdrop', 'i_notice', 'i_notice', 'i_notice', 'i_vending'])
        for z, c in (('nl0', 'red'), ('nr0', 'blue')):
            q = R.Z[z]
            R.back(z, ['i_window_curtain'])
            R.putl('i_sofa_' + c, q[0], q[1] + 1)
            R.putl('i_coffee', q[0], q[1] + 3)
        R.putl('i_sofa_teal', 10, 7)
        R.putl('i_coffee', 10, 9)
        R.put('i_armchair_blue', 8, 9)                      # the beanbags
        R.put('i_armchair_red', 14, 9)
        R.put('i_armchair_red', 6, 6)
        R.put('i_armchair_blue', 16, 6)
        R.putl('i_duel', 5, 11)
        R.seat('i_chair', [(5, 12), (6, 12)], 'n')
        R.putl('i_duel', 16, 11)
        R.seat('i_chair', [(16, 12), (17, 12)], 'n')
        R.putl('i_sofa_blue', 1, 13)
        R.putl('i_lowshelf', 20, 13)
        R.rug('i_rug_blue', R.ex, 12)
        R.walls(['i_poster0', 'i_poster1', 'i_clock'], 2)
    elif kind == 'council':
        R = mk(19, 14)
        R.alcove(9, 3)
        R.exit()
        R.back('alc', ['i_painting0', 'i_painting1', 'i_banner_blue', 'i_painting2', 'i_painting3'])
        R.putl('i_books', 1, 6)                             # the binder cabinet
        R.putl('i_books', 3, 6)
        R.putl('i_books', 14, 6)
        R.hang('i_notice', 16, 5)
        for x in (7, 9, 11):                                # horseshoe table, open towards the public chairs
            R.putl('i_table', x, 7)
        R.put(R.v('i_table', 'e'), 7, 9)
        R.put(R.v('i_table', 'w'), 12, 9)
        # round 8: fewer chairs - four behind the table, two a side and eight before it stood in one another
        R.seat('i_chair', [(8, 6), (10, 6)])
        R.seat('i_chair', [(6, 9)], 'e')
        R.seat('i_chair', [(13, 9)], 'w')
        R.seat('i_chair', [(x, 11) for x in (4, 6, 13, 15)], 'n')
        R.put('i_plant', 1, 12)
        R.put('i_plant', 17, 12)
    elif kind == 'offices':
        R = mk(23, 15)
        R.bays(3, 4, 1)
        R.exit()
        for i in range(3):
            z = R.Z['bay%d' % i]
            R.back(z, [('i_books', 'i_filing', 'i_books')[i], ('i_painting1', 'i_map', 'i_notice')[i], ('i_filing', 'i_books', 'i_cupboard')[i]])
            R.putl(('i_desk', 'i_deskpc', 'i_desk')[i], z[0] + 2, z[1] + 2)
            R.put(R.v('i_chair', 'n'), z[0] + 3, z[1] + 3, solid=False)
            R.put(('i_plant', 'i_globe', 'i_vase')[i], z[2], z[3])
        R.putl('i_bench_in', 2, 10)                         # the waiting bench
        R.putl('i_bench_in', 4, 10)
        R.putl('i_coffee', 2, 13)                           # the tray
        R.putl('i_trophy', 15, 13)                          # the long trophy case
        R.putl('i_trophy', 17, 13)
        R.putl('i_trophy', 19, 13)
        R.side('main', 'R', ['i_cooler'], 8, 10)
        R.hang('i_notice', 8, 6)
        R.corners('main', ['i_plant', None])
    elif kind == 'office':
        R = mk(17, 13, floor_='f_carpet_blue')
        R.alcove(7, 3)
        R.exit()
        a = R.Z['alc']
        R.back('alc', ['i_window_curtain', 'i_window_curtain', 'i_window_curtain'])
        R.put('i_armchair_blue', 8, a[3] - 1)
        R.put('i_desk', 8, a[3])
        R.putl('i_books', 1, 6)
        R.hang('i_painting0', 4, 5)
        R.hang('i_painting1', 12, 5)
        R.hang('i_painting2', 14, 5)
        R.hang('i_clock', 15, 5)
        R.rug('i_rug_red', 8, 9)
        R.seat('i_chair', [(8, a[3] + 2), (9, a[3] + 2)], 'n')
        R.side('main', 'L', ['i_sofa_blue'], 8, 11)
        R.putl('i_deskpc', 13, 9)                           # the secretary's desk
        R.seat('i_chair', [(14, 10)], 'n')
        R.put('i_filing', 15, 7)
        R.put('i_globe', 15, 11)
        R.put('i_plant', 1, 11)
    elif kind == 'workshop':
        R = mk(17, 12)
        R.L(5, 3, 'tl')
        R.exit(9)
        R.back('wing', ['i_shelf_pots', 'i_stove', 'i_curio', 'i_books', 'i_shelf_pots'])
        R.back((1, 6, 5, 6), ['i_poster0', 'i_cardtable', 'i_poster2'])
        R.put('i_easel', 1, 8)
        R.put('i_easel', 4, 8)
        R.putl('i_roundtable', 7, 7)
        R.seat('i_chair', [(7, 8), (8, 8)], 'n')
        R.putl(R.v('i_bed_teal', 'w'), 14, 10)              # stands in for the hammock
        R.put('i_armchair_red', 15, 7)
        R.putl('stack', 11, 8)                              # towers of boxes
        R.put('crate', 13, 6)
        R.put('crate', 1, 10)
        R.put('i_paper', 2, 10)
        R.put('i_paper', 5, 10)
        R.walls(P4 + POST, 5)
    elif kind == 'clinic':
        # front: the six curtained beds and the dispensary hatch; behind the inner wall: the long ward with its row of beds
        R = mk(20, 15)
        R.carve(1, 3, 18, 13)
        R.wallh(7, 1, 18, doors=[15])
        R.Z['ward'], R.Z['front'] = (1, 3, 18, 6), (1, 10, 18, 13)
        R.exit(13)
        for i in range(6):
            x = 1 + i * 3
            R.put('i_hbed', x, 4)
            R.put('i_nightstand', x + 1, 3)
            R.put('i_iv', x + 2, 3)
        for i in range(6):
            x = 1 + i * 2
            R.put('i_hbed', x, 11)
            if i < 5:
                R.put(R.v('i_screen', 'e'), x + 1, 11)
        R.hang('i_poster2', 12, 9)                          # the eye chart
        R.hang('i_notice', 13, 9)
        R.put(R.v('i_counter', 'w'), 17, 13)                # dispensary hatch with the medicine cabinets behind it
        for y in (11, 12, 13):
            R.put(R.v('i_medcab', 'w'), 18, y)
        R.put('i_sink', 14, 10)
        R.put('i_cooler', 1, 13)
    elif kind == 'gym':
        R = mk(25, 16)
        R.splitv(18, 9, 2, floor_b='f_check')
        R.exit(6)
        R.back('a', ['i_hoop', 'i_scoreboard', 'i_notice', 'i_banner_red', 'i_hoop'])
        R.side('a', 'L', ['i_bag', 'i_bag', 'i_bag'], 4, 9)
        R.grid((3, 5, 9, 8), 'i_weights', 3, 2, mx=0, my=0)
        R.putl('i_benchpress', 10, 5)
        R.putl('i_horse', 14, 5)
        for x in (11, 13):                                  # the ring of duel tables on rubber matting
            for y in (11, 12):
                R.rug('i_mat', x, y)
        R.putl('i_duel', 12, 10)
        R.putl('i_duel', 12, 13)
        R.put(R.v('i_duel', 'e'), 10, 12)
        R.put(R.v('i_duel', 'w'), 15, 12)
        R.rug('i_mat', 2, 12)
        R.rug('i_mat', 2, 13)
        R.back('b', ['i_lockers', 'i_lockers'])
        R.side('b', 'R', ['i_bench_in', 'i_towelrack', 'i_cooler'], 6, 13)
        R.put('i_towelrack', 19, 13)
    elif kind == 'baths':
        if name == 'b_spa':
            R = __import__('rooms3').spa(mk)
        else:
            R = mk(21, 15)
            R.L(6, 4, 'tr')
            R.exit(5)
            R.water(3, 5, 12, 12)
            R.water(13, 9, 17, 12)
            R.back('wing', ['i_towelrack', None, None, None, 'i_window_curtain', None, None, 'i_plant'])
            R.back((15, 7, 19, 7), ['i_lockers', 'i_lockers'])
            R.side('main', 'R', ['i_bench_in', 'i_towelrack'], 9, 13)
            R.side('main', 'L', ['i_plant', 'i_bench_in'], 9, 13)
            R.rug('towel_red', 2, 4)
            R.rug('towel_blue', 13, 6)
            R.scatter(['i_plant', 'i_vase', 'i_towelrack'], 3)
    elif kind == 'shop':
        R = mk(17, 13)
        if name == 'b_cardshop':
            R = mk(13, 19)
            R.box()
            R.exit(7)
            R.back('main', ['i_books', 'i_goods', 'i_curio', 'i_books', 'i_boosters'])   # wall of binders, the case of things not for sale
            for y in (6, 8, 10, 12):                            # eight tournament tables
                for x in (2, 8):
                    R.putl('i_duel', x, y)
                    R.seat('i_chair', [(x, y + 1), (x + 1, y + 1)], 'n')
            R.putl('i_counter', 1, 15)                          # glass counters of singles
            R.putl('i_cardcase', 4, 15)
            R.putl('i_cardcase', 6, 15)
            R.put('i_cardrack', 11, 15)
            R.put('crate', 11, 17)                              # long boxes of bulk
            R.put('crate', 10, 17)
            R.put('crate', 1, 17)
            R.rug('i_rug_teal', R.ex - 1, 17)
            R.walls(['i_poster2', 'i_poster3'], 1)
        elif name == 'b_boutique':
            R.alcove(5, 3, 10)
            R.exit(6)
            a = R.Z['alc']
            R.back('alc', ['i_mirror', 'i_window_curtain', 'i_mannequin'])
            R.rug('i_rug_red', a[0] + 2, a[3])
            R.back('main', ['i_clothrack', 'i_clothrack', 'i_goods', None, None, None, None, None, 'i_wardrobe'])
            R.putl('i_counter', 1, 9)
            R.put('i_mannequin', 6, 9)
            R.put('i_mannequin', 8, 10)
            R.side('main', 'R', ['i_clothrack', 'i_shoes', 'i_drawers'], 7, 11)
            R.put('i_plant', 1, 11)
            R.walls(['i_poster1', 'i_clock'], 2)
        elif name == 'b_pawn':
            R.L(5, 3, 'tl')
            R.exit(9)
            R.back('wing', ['i_curio', 'i_curio', 'i_clock', 'i_trophy', 'i_wardrobe'])
            R.back((1, 6, 5, 6), ['i_cardcase', 'i_chest'])
            R.putl('i_counter', 7, 7)
            R.side('main', 'R', ['i_globe', 'i_vase', 'i_floorlamp', 'i_chest'], 5, 11)
            R.side('main', 'L', ['i_piano'], 9, 9)
            R.put('i_drawers', 1, 11)
            R.put('i_mirror', 3, 11)
            R.rug('i_rug_red', R.ex, 10)
            R.walls(['i_painting3', 'i_dart', 'i_painting1'], 2)
        elif name == 'b_fish':
            R = mk(17, 13, mat_='wood', floor_='f_stone')
            R.L(5, 3, 'tr')
            R.exit(6)
            R.back('wing', ['i_net', 'i_goods', 'i_oars'])
            R.putl('i_fishice', 2, 6)
            R.putl('i_fishice', 6, 6)
            R.back((11, 6, 15, 6), ['i_fishice', 'i_sink'])
            R.putl('i_fishice', 2, 8)
            R.side('main', 'R', ['crate', 'barrel', 'i_coil'], 8, 11)
            R.side('main', 'L', ['i_anchor', 'barrel'], 9, 11)
            R.putl('i_counter', 10, 9)                          # the end stall
            R.put('crate', 4, 10)                               # the crate the cards are played on, clear of the door mat
            R.put('i_stool', 3, 10, solid=False)
            R.put('i_stool', 5, 10, solid=False)
        elif name == 'b_store':
            # The Campus Store as before (box with a niche each side), and to the right through the right niche the aisle of the Buddy
            # Decks (Spielgestalter 10.12.2026): one long shelf on its back wall. The shelf itself is drawn at runtime, so that it fills
            # (academy/src/buddy-decks.js: SHELF_TX/SHELF_TY/SHELF_CELLS = BUDDY_SHELF); here its cells are only kept: blocked, nothing
            # stood in front of it, nothing hung above it, no window behind it. The right end of the aisle stays free for the machines.
            R = mk(33, 13)
            R.carve(3, 3, 13, 11, 'main')
            R.carve(1, 6, 2, 8, 'nl0')
            R.carve(14, 6, 15, 8, 'nr0')
            R.carve(16, 7, 16, 8)                               # the doorway into the aisle
            R.carve(17, 3, 31, 8, 'aisle')
            R.exit(8)
            sx, sy, sw = BUDDY_SHELF
            for x in range(sx, sx + sw):
                R.used.add((x, sy)); R.B.add((x, sy)); R.top[(x, sy)] = sy * 16 + 16 - 47
                R.hung.update({(x, sy - 1), (x, sy - 2)})
                R.keep.add((x, sy + 1))
            R.keep.update({(x, y) for x in range(17, 32) for y in (4, 5)})       # room to stand and look at the shelf
            R.keep.update({(x, y) for x in range(28, 32) for y in range(4, 9)})  # the right end: kept for the machines (Copy-O-Mat …)
            R.back('main', ['i_goods', 'i_boosters', 'i_mail', 'i_goods'])       # the mail window at the back
            R.putl('i_counter', 3, 6)
            R.putl('i_cardcase', 7, 6)                          # glass counter of dice
            R.putl('i_display', 10, 6)
            R.putl('i_display', 7, 9)
            R.putl('i_display', 10, 9)
            R.back('nl0', ['i_clothrack'])                      # uniform shirts
            R.back('nr0', ['i_cardrack'])                       # postcards
            R.put('i_lowshelf', 3, 11)
            R.putl('i_clothrack', 12, 11)
            R.rug('i_rug_teal', R.ex, 10)
            R.put('i_display', 4, 8)                            # what rooms3.dense() set into the old store, now by hand (R.hand: dense()
            R.put('i_xplant_snake', 1, 8)                       # would fill the aisle and stand a rack before the counter)
            R.put('i_xmannequin_red', 17, 8)
            R.hand = True
            R.put('i_xplant_palm', 17, 3)                       # the aisle: a plant at each end of the shelf, a bench to look from
            R.put('i_xplant_fern', 30, 3)
            R.putl('i_bench_in', 23, 8)
            R.rug('i_rug_red', 24, 6)
            R.walls(POST, 2)
        else:
            R.splith(5, 13, 2, floor_back='f_stone') if False else R.niches(2, [(6, 8)])
            R.exit()
            R.back('main', ['i_goods', 'i_boosters', 'i_mail', 'i_goods'])       # the mail window at the back
            R.putl('i_counter', 3, 6)
            R.putl('i_cardcase', 7, 6)                          # glass counter of dice
            R.putl('i_display', 10, 6)
            R.putl('i_display', 7, 9)
            R.putl('i_display', 10, 9)
            R.back('nl0', ['i_clothrack'])                      # uniform shirts
            R.back('nr0', ['i_cardrack', 'i_cooler'])           # postcards
            R.put('i_lowshelf', 3, 11)
            R.putl('i_clothrack', 12, 11)
            R.rug('i_rug_teal', R.ex, 10)
            R.walls(POST, 2)
    elif kind == 'theatre':
        R = mk(24, 18, windows=False)
        R.alcove(9, 3)
        R.exit()
        a = R.Z['alc']
        R.hang('i_curtain', (a[0] + a[2]) // 2, 2)
        R.put('i_stage', (a[0] + a[2]) // 2, a[1] + 1)
        R.over('i_floorlamp', (a[0] + a[2]) // 2, a[1] + 1)   # the ghost light
        m = R.Z['main']
        R.back((1, m[1], a[0] - 2, m[1]), ['i_spot', 'i_clothrack', 'i_clothrack'])
        R.back((a[2] + 2, m[1], 22, m[1]), ['i_clothrack', 'i_mannequin', 'i_spot'])
        seat = R.pick('i_seats', 'i_pew')
        R.grid((2, 8, 21, 15), seat, 4, 2, mx=1, my=0)
        R.corners('main', ['i_plant', 'i_plant'])
        R.walls(POST + ['i_torch_in', 'i_torch_in'], 4)
    elif kind == 'dorm':
        # lobby in front; behind the inner wall the common room and one of the twin rooms
        R = mk(25, 17)
        R.carve(1, 3, 23, 15)
        R.wallh(8, 1, 23, doors=[8])
        R.wallv(16, 3, 7, doors=[5])
        R.Z['common'], R.Z['twin'], R.Z['front'] = (1, 3, 15, 7), (17, 3, 23, 7), (1, 11, 23, 15)
        R.refloor(R.Z['common'], 'f_wood')
        R.exit(12)
        R.putl('i_kitchen', 1, 3)                           # kitchenette
        R.hang('i_board', 6, 2)                             # the league board
        R.put('i_jukebox', 9, 3)                            # karaoke machine
        R.putl('i_sofa_blue', 11, 3)
        R.put(R.v('i_sofa_blue', 'e'), 1, 7)
        R.putl('i_table', 5, 6)                             # the big draft table, eight chairs
        R.putl('i_table', 7, 6)
        R.seat('i_chair', [(x, 5) for x in range(5, 9)])
        R.seat('i_chair', [(x, 7) for x in range(5, 9)], 'n')
        R.putl('i_tv', 12, 7)
        R.put('i_bed_blue', 17, 4)                          # twin room: two beds, two desks, a sink
        R.putl('i_desk', 18, 3)
        R.put('i_sink', 21, 3)                              # one desk between the beds: a second one stood in the bed at the wall (verify_clip.py)
        R.put('i_bed_teal', 23, 4)
        R.seat('i_chair', [(18, 4)], 'n')
        R.rug('i_rug_teal', 20, 7)
        R.putl('i_mail', 1, 11)                             # wall of mailboxes
        R.putl('i_mail', 4, 11)
        R.hang('i_notice', 11, 10)
        R.hang('i_gatebars', 14, 10)                        # the lift
        R.putl('i_trophy', 17, 11)
        R.putl('i_counter', 20, 13)                         # the desk
        R.put(R.v('i_sofa_blue', 'e'), 1, 16)               # clear of the mailboxes above it
        R.putl('i_coffee', 2, 15)
        R.put('i_plant', 23, 15)
        R.put('i_plant', 23, 11)
        R.rug('i_rug_blue', R.ex, 13)
    elif kind == 'manor':
        # front hall with the coat racks and the stair; behind the inner wall the duel room and one of the small rooms
        R = mk(21, 17, windows=False)
        R.carve(1, 3, 19, 15)
        R.wallh(9, 1, 19, doors=[9])
        R.wallv(14, 3, 8, doors=[7])
        R.Z['duel'], R.Z['room'], R.Z['front'] = (1, 3, 13, 8), (15, 3, 19, 8), (1, 12, 19, 15)
        R.exit()
        R.back('duel', ['i_backdrop', 'i_notice', 'i_books', 'i_backdrop'])     # dust sheets, the calendar
        R.grid((1, 5, 13, 8), 'i_duel', 4, 2, chair='i_chair', mx=1, my=0)
        R.back('room', ['i_books', 'i_map', 'i_wardrobe'])
        R.put('i_bed_teal', 19, 6)
        R.putl('i_desk', 17, 8)
        R.seat('i_chair', [(17, 7)])
        for x in (1, 3, 5, 7, 11):                          # five rows of coat hooks
            R.putl('i_clothrack', x, 12)
        R.putl('i_stairs', 14, 13)
        R.putl('i_backdrop', 17, 12)
        R.putl('i_bench_in', 1, 15)
        R.put('i_chest', 19, 15)
    elif kind == 'kitchen':
        R = mk(17, 12)
        R.L(5, 3, 'tr')
        R.exit(12)
        R.back('wing', ['i_fridge', 'i_kitchen', 'i_stove', 'i_sink'])
        R.back((11, 6, 15, 6), ['i_shelf_pots', 'i_radio'])
        for x in (3, 5, 7):                                 # one long table with a bench on either side
            R.putl('i_table', x, 8)
            R.putl('i_bench_in', x, 7)
            R.putl(R.v('i_bench_in', 'n'), x, 9)
        R.side('main', 'R', ['i_sacks', 'barrel'], 8, 10)
        R.put('i_sacks', 1, 10)
        R.put('i_keg', 1, 6)
        R.walls(P4 + P4, 5)                                 # the group photographs
    elif kind == 'cafe':
        import rooms3
        R = rooms3.cafe(mk)
    elif kind == 'bar':
        R = mk(20, 14, windows=False)
        R.splitv(14, 9, 2, floor_b='f_stone')
        R.exit(7)
        R.back('a', ['i_barshelf', 'i_barshelf', 'i_dart', 'i_jukebox'])
        R.putl('i_counter_long', 1, 6)
        for i in range(5):
            R.put('i_stool', 1 + i, 7, solid=False)
        tb = R.pick('i_roundtable', 'i_table')
        R.putl(tb, 1, 10)
        R.seat('i_chair', [(1, 11), (2, 11)], 'n')
        R.putl(tb, 9, 7)
        R.seat('i_chair', [(9, 8), (10, 8)], 'n')
        R.putl('i_duel', 11, 11)                            # the one felt-topped corner table
        R.seat('i_chair', [(11, 12), (12, 12)], 'n')
        R.seat('i_chair', [(11, 10), (12, 10)])
        R.put('i_candles', 13, 5)
        R.put('i_candles', 1, 12)
        R.put('i_anchor', 4, 12)
        R.back('b', ['i_keg', 'i_keg', 'i_shelf_metal'])
        R.side('b', 'R', ['barrel', 'crate', 'barrel', 'i_sacks'], 6, 12)
        R.put('i_keg', 15, 12)
        R.walls(P4, 3)                                      # the pinned photographs
    elif kind == 'arcade':
        R = mk(22, 14, windows=False)
        R.niches(2, [(6, 8)])
        R.exit()
        R.back('main', ['i_cab_purple', 'i_cab_teal', 'i_cab_red', 'i_cab_purple', 'i_cab_teal', 'i_cab_red', 'i_cab_purple', 'i_cab_teal', 'i_cab_red'])
        R.grid((4, 6, 17, 7), 'i_cab_red', 3, 1, mx=0, my=0)
        for x in (5, 8, 12, 15):                            # the line of old holo-pods
            R.putl('i_altar', x, 9)
        R.back('nl0', ['i_vending'])                        # stands in for the claw machine
        R.back('nr0', ['i_cardrack', 'i_cooler'])
        R.putl('i_pooltable', 3, 12)                        # stands in for air hockey
        R.rug('i_mat', 8, 12)                               # dance pad
        R.putl('i_counter', 16, 12)                         # ticket counter
        R.put('i_stool', 15, 12, solid=False)
        R.walls(POST, 3)
    elif kind == 'storage':
        R = mk(18, 12, windows=False)
        R.L(5, 3, 'tl' if v % 2 else 'tr')
        R.exit(8)
        if name == 'b_boathouse':
            R = __import__('rooms3').boathouse(mk, v)
        else:
            R.back('wing', ['i_toolwall', 'i_shelf_metal', 'i_cupboard'])
            R.putl('i_workbench', 3, 6) if v % 2 == 0 else R.putl('i_xsawhorse', 4, 7)   # the middle is filled by rooms3.dense (stacks of crates, barrels, sacks)
            R.put('i_xstool_plank', 3 if v % 2 == 0 else 4, 7 if v % 2 == 0 else 8, solid=False) if v % 2 == 0 else None   # the stacks and shelf aisles: rooms3.stock
    elif kind == 'inn':
        R = mk(23, 15)
        R.splitv(14, 8, 2, floor_b='f_carpet_red')
        R.exit(7)
        R.back('a', ['i_barshelf', 'i_fire', 'i_painting2', 'i_stairs'])
        R.putl('i_counter', 1, 6)
        tb = R.pick('i_roundtable', 'i_table')
        R.grid((1, 8, 12, 12), tb, 4, 2, chair='i_chair', mx=0, my=0)
        R.put('i_keg', 13, 5)
        R.put('i_lectern', R.ex + 2, 13)                    # the guest book on the hall table
        R.back('b', ['i_bed_red', 'i_nightstand', 'i_bed_blue', 'i_wardrobe'])
        R.side('b', 'R', ['i_drawers', 'i_armchair_red', 'i_floorlamp'], 8, 13)
        R.rug('i_rug_red', 18, 10)
        R.put('i_shoes', 15, 13)
        R.corners('a', ['i_plant', None])
        R.walls(['i_window_curtain', 'i_clock', 'i_map'], 2)
    elif kind == 'bungalow':
        cols = ['blue', 'red', 'teal']
        R = mk(15, 10)
        R.box()
        flip = (seed // 4) % 2 == 1
        if name == 'bungalow7':                              # number 8 on the row: the laundry
            R.exit(8)
            R.back('main', ['i_sink', 'i_tub', 'i_tub', 'i_sink', 'i_cupboard', 'i_towelrack', 'i_lockers'])
            R.put('clothesline', 4, 6, solid=False)
            R.put('clothesline', 10, 6, solid=False)
            R.putl('i_clothrack', 1, 8)
            R.putl('i_bench_in', 11, 8)
            R.put('i_sacks', 13, 6)
            R.put('i_sacks', 4, 8)
            R.walls(['i_notice', 'i_clock'], 1)
        else:                                                # one long plank room: three beds, three footlockers, the desk by the window
            R.exit(7)
            R.clean = True                                   # every piece stands where its picture has room (Room.put)
            foot = v % 2 == 1
            near = lambda x: any((x + d, r) in R.resv for d in (-1, 0, 1) for r in (3, 4))
            slots = next((sl for sl in ((1, 5, 9), (4, 7, 10), (5, 8, 11), (3, 6, 9)) if not any(near(x) for x in sl)), (1, 5, 9))
            for i in range(3):                               # three residents, three beds: a bed beside a cell the story stands somebody on would be taken out
                x = slots[i]                                 # again (its picture reaches into that cell), so the row of beds moves along the wall
                R.put('i_bed_' + cols[(seed + i) % 3], x, 4)
                # the footlocker: before the bed with a strip of floor between, or at the wall beside it - never in the bed's
                # outline (verify_clip.py: a chest on the cell at the foot of a bed lies over its footboard)
                # (at the wall first: a locker out in the room takes the floor the residents' own things stand on)
                # (round 7: the locker stands at the wall right beside its bed, a strip of floor between them - never out in the room)
                stand_ = foot and i < 2 and i == v // 2          # this bed gets a nightstand on its right
                if stand_:
                    R.put('i_nightstand', x + 1, 3, pull=-1) or R.put('i_nightstand', x + 2, 3, pull=-1)
                any(R.put('i_chest', cx_, 3, pull=pl_) for cx_, pl_ in (((x - 1, 1), (x + 2, -1), (x + 3, -1), (x - 2, 1)) if stand_ else ((x + 1, -1), (x - 1, 1), (x + 2, -1), (x - 2, 1)))) \
                    or any(R.put('i_chest', cx_, 3) for cx_ in sorted(range(1, 14), key=lambda c_: abs(c_ - x)))   # every resident has one: the nearest free wall
            R.hang('i_window_curtain', 13, 2)
            R.putl('i_desk', 12, 3)
            R.seat('i_chair', [(12, 4)], 'n')
            R.hang('i_poster%d' % (seed % 4), 3 if foot else 7, 2)
            R.hang('i_window_curtain', 7 if foot else 3, 2)
            if rid not in __import__('rooms3').BUNGALOW:      # (the bungalows of the row: every such thing by hand, rooms3.BUNGALOW)
                R.put(('i_shoes', 'i_plant', 'i_lowshelf', 'i_floorlamp')[v], 13 if v != 2 else 12, 8)
                R.put(('i_floorlamp', 'i_shoes', 'i_plant', 'i_shoes')[v], 1, 8)
            R.rug('i_rug_' + cols[(seed + 2) % 3], R.ex + 2, 7)
    elif kind == 'towerroom':
        R = mk(13, 13, windows=False)
        R.octagon(2)
        R.exit()
        if name == 'lighthouse':
            R.put('i_lens', 6, 7)
            R.back('mid', ['i_map', 'i_stairs'])
            R.side('main', 'L', ['i_coil', 'barrel'], 6, 9)
            R.side('main', 'R', ['i_console', 'crate'][1:], 6, 9)
            R.putl('i_desk', 9, 6)                              # the keeper's log, clear of the foot of the stairs
        elif name == 'mast':
            R.back('mid', ['i_radio', 'i_map', 'i_stairs'])
            R.side('main', 'L', ['i_console', 'i_shelf_metal'][:1], 6, 7)
            R.putl('i_console', 1, 7)
            R.putl('i_shelf_metal', 10, 8)
            R.put(R.v('i_chair', 'n'), 4, 4, solid=False)       # at the set, not out in the room
            R.put('crate', 2, 10)
            R.putl('i_desk', 9, 10)                             # the logbook
            R.put(R.v('i_chair', 'n'), 8, 10, solid=False)
        else:
            R.back('mid', ['i_gears', 'i_stairs'])
            R.putl('i_gears', 1, 7)
            R.putl('i_workbench', 8, 8)
            R.put('crate', 2, 10)
            R.put('i_coil', 10, 10)
            R.put('i_anvil', 6, 8)
        R.walls(['i_torch_in', 'i_torch_in', 'i_clock'], 2)
    elif kind == 'lobby':
        # the atrium with the fountain and the lift; behind an inner wall one of the suites (bedroom with duel table, bathroom)
        R = mk(27, 17)
        R.carve(1, 3, 25, 15)
        R.wallv(18, 3, 15, doors=[7])
        R.wallh(10, 19, 25, doors=[23])
        R.Z['main'], R.Z['suite'], R.Z['bath'] = (1, 3, 17, 15), (19, 3, 25, 9), (19, 13, 25, 15)
        R.refloor(R.Z['suite'], 'f_carpet_blue')
        R.exit(9)
        R.hang('i_gatebars', 9, 2)                          # the glass lift
        for i, x in enumerate((2, 4, 6, 12, 14)):           # the captains' portraits
            R.hang(P4[i % 4], x, 2)
        R.hang('i_scoreboard', 16, 2)                       # the residents' board
        R.put('i_c5_prismfount', 9, 10) or R.put('i_vase', 9, 9)
        R.putl('i_counter', 1, 5)                           # concierge
        R.put(R.v('i_sofa_blue', 'e'), 1, 11)
        R.put(R.v('i_sofa_teal', 'w'), 17, 13)
        R.put('i_plant', 1, 15)
        R.put('i_plant', 17, 15)
        R.put('i_vase', 17, 3)
        R.back('suite', ['i_wardrobe', 'i_window_curtain', 'i_bed_teal', 'i_nightstand', 'i_window_curtain', 'i_lowshelf'])
        R.putl('i_duel', 20, 8)
        R.seat('i_chair', [(20, 9), (21, 9)], 'n')
        R.put('i_armchair_blue', 25, 7)
        R.putl('i_tub', 19, 13)                              # the long tub (three cells)
        R.put('i_sink', 22, 13)
        R.put('i_towelrack', 25, 13)
        R.put('i_mirror', 23, 13)
    elif kind == 'arena':
        R = mk(31, 23, windows=False)
        R.octagon(6)
        R.exit()
        cx = 15
        tier = R.pick('i_tier', 'i_pew')
        # ranks all round the floor: back wall, both flanks, and either side of the tunnel
        for x in (7, 10, 18, 21):
            R.putl(tier, x, 5)
        for y in (11, 14):
            R.putl(R.v(tier, 'e'), 1, y)
            R.putl(R.v(tier, 'w'), 28, y)
        for x in (7, 10, 19, 22):
            R.putl(R.v(tier, 'n'), x, 19)
        for x, c in ((13, 'red'), (15, 'blue'), (17, 'teal')):
            R.hang('i_banner_' + c, x, 2)
        if not R.put('i_dais', cx - 1, 12):                  # the raised duel stage
            R.put('i_duel', cx, 11)
        R.walls(['i_torch_in', 'i_gatebars', 'i_torch_in', 'i_scoreboard', 'i_torch_in', 'i_torch_in'], 6)
        for x in (cx - 3, cx + 2):
            R.put('i_trophy_big', x, 19) or R.put('statue', x, 19)
        R.put('i_brazier', 6, 9)
        R.put('i_brazier', 24, 9)
        R.put('i_brazier', 6, 15)
        R.put('i_brazier', 24, 15)
        R.putl('i_counter', 13, 6)                          # the concourse stand
    elif kind == 'duelroom':
        R = mk(16, 13, windows=False)
        R.octagon(3)
        R.exit()
        R.back('mid', ['i_scoreboard', 'i_console'])
        R.rug('i_rug_blue', 8, 8)                           # the round dais
        R.putl('i_duel', 7, 7)
        R.put('i_armchair_blue', 8, 5)                      # the judge's chair
        R.put(R.v('i_pew', 'e'), 1, 8)                      # two rows of witness benches
        R.put(R.v('i_pew', 'e'), 3, 8)
        R.put('i_spot', 4, 4)                               # projectors
        R.put('i_spot', 12, 5)
        R.put('i_spot', 13, 8)
        R.walls(['i_banner_blue', 'i_banner_red'], 2)
    elif kind == 'observatory':
        R = mk(18, 14, windows=False)
        R.octagon(3)
        R.exit()
        R.back('mid', ['i_starchart', 'i_board', 'i_stairs', 'i_starchart'])
        R.put('i_telescope', 9, 8)
        R.rug('i_rug_blue', 8, 10)
        R.putl('i_orrery', 3, 7)
        R.putl('i_desk', 13, 8)                             # the observing log
        R.put(R.v('i_chair', 'n'), 14, 9, solid=False)
        R.put('i_gears', 2, 9) or R.put('i_globe', 2, 9)    # the dome's crank
        R.walls(['i_starchart', 'i_map', 'i_starchart'], 2)
    elif kind == 'greenhouse':
        R = mk(23, 13)
        R.L(6, 3, 'tr')
        R.exit(8)
        R.back('wing', ['i_shelf_pots', 'i_sink', 'i_shelf_pots', 'i_cupboard'])
        pl = ['i_plant', 'planter_pink', 'planter_yellow', 'i_plant', 'planter_white']
        for j, y in enumerate((6, 8)):
            for i in range(7):
                R.put(pl[(i + j * 2) % 5], 2 + i * 2, y)
        R.back((16, 6, 21, 6), ['i_workbench', 'i_stove'])  # potting bench, the stove
        R.put('i_armchair_red', 20, 7)                      # the chair by the stove
        R.side('main', 'R', ['i_sacks', 'barrel'], 9, 11)
        R.side('main', 'L', ['i_vase', 'i_plant'], 9, 11)
        for i in range(3):                                  # the rose bench
            R.put('planter_pink', 12 + i * 2, 11)
        R.put('i_plant', 18, 11)
    elif kind == 'works':
        # press floor with the two presses; the ink room and the manager's office behind inner walls
        R = mk(26, 16, windows=False)
        R.carve(1, 3, 24, 14)
        R.wallv(17, 3, 14, doors=[5, 12])
        R.wallh(8, 18, 24)
        R.Z['a'], R.Z['off'], R.Z['ink'] = (1, 3, 16, 14), (18, 3, 24, 7), (18, 11, 24, 14)
        R.refloor(R.Z['off'], 'f_wood')
        R.exit(9)
        R.back('a', ['i_gears', 'i_toolwall', 'i_shelf_metal', 'i_shelf_metal', 'i_shelf_metal'])   # the drying racks
        R.putl('i_press', 2, 8)
        R.putl('i_press', 8, 8)
        R.putl('i_workbench', 12, 11)                       # stands in for the guillotine
        for x, y in ((6, 8), (1, 10), (2, 10), (5, 11), (6, 12), (13, 7), (14, 7), (1, 14), (2, 14), (3, 14), (15, 14)):
            R.put('i_paper', x, y)                          # drifts of sheets
        R.put('stack', 13, 14)
        R.back('off', ['i_filing', 'i_notice', 'i_books'])  # the wall calendar
        R.putl('i_desk', 20, 6)
        R.seat('i_chair', [(21, 7)], 'n')
        R.put('i_chest', 24, 4)                             # the safe
        R.back('ink', ['i_shelf_pots', 'i_flasks', 'i_shelf_pots'])
        R.put('i_keg', 24, 13)
        R.put('i_keg', 24, 14)
        R.put('crate', 21, 14)
        R.walls(['i_notice', 'i_clock', 'i_poster2'], 2)
    elif kind == 'vault':
        # a square hall, every wall mosaic; two benches face each other across the table with the inlaid board
        R = mk(14, 12, windows=False)
        R.box()
        R.exit()
        for x in (1, 3, 9, 11):
            R.hang('i_mural', x, 2)
        R.hang('i_gatebars', 6, 2)                          # the inner door
        R.putl('i_bench_in', 6, 5)
        R.put('duel_table', 6, 6) or R.putl('i_altar', 6, 6)
        R.putl(R.v('i_bench_in', 'n'), 6, 7)
    elif kind == 'jobs':
        R = mk(13, 10)
        R.box()
        R.exit()
        for x in (4, 6, 8):                                 # the cork wall
            R.hang('i_notice', x, 2)
        R.putl('i_cardcase', 1, 3)                          # the glass cases beside it
        R.putl('i_cardcase', 10, 3)
        R.putl('i_bench_in', 1, 7)
        R.put('i_plant', 11, 8)
        R.putl('i_table', 9, 6)
        R.seat('i_chair', [(9, 7)], 'n')
    elif kind == 'home':                                     # a house in town or out in the country: one lived-in room
        hut = name in ('b_hut', 'b_lodge', 'b_farmhouse')
        R = mk(15, 11, mat_='wood' if hut else None)
        R.box()
        R.exit(7)
        flip = (seed // 4) % 2 == 1
        cols = ['blue', 'red', 'teal']
        if name == 'b_hut':                                  # a fisherman's or a herdsman's hut
            R.back('main', ['i_stove', 'i_shelf_pots', 'i_net', 'i_cupboard', 'i_oars'][v % 2:][:4])
            R.put('i_bed_' + cols[seed % 3], 12, 5)
            R.putl('i_table', 3, 6)
            R.seat('i_chair', [(3, 7)], 'n')
            R.side('main', 'L', ['barrel', 'i_coil', 'crate'], 5, 8)
            R.put('i_sacks', 12, 8)
        else:
            R.back('main', (['i_kitchen', 'i_stove', 'i_sink', 'i_cupboard', 'i_wardrobe'], ['i_fire', 'i_lowshelf', 'i_kitchen', 'i_sink', 'i_drawers'],
                            ['i_wardrobe', 'i_kitchen', 'i_stove', 'i_shelf_pots', 'i_drawers'], ['i_cupboard', 'i_fire', 'i_kitchen', 'i_sink', 'i_lowshelf'])[v])
            R.put('i_bed_' + cols[seed % 3], 12, 5)
            R.put('i_nightstand', 11, 3) if v % 2 else R.put('i_chest', 12, 6)
            tb = R.pick('i_roundtable', 'i_table')
            R.putl(tb, 3, 6)
            R.seat('i_chair', [(3, 7), (4, 7)], 'n')
            R.put(('i_armchair_red', 'i_armchair_blue', 'i_sofa_blue', 'i_armchair_red')[v], 8, 8)
            R.rug('i_rug_' + cols[(seed + 1) % 3], 8, 6)
            R.put(('i_plant', 'i_floorlamp', 'i_shoes', 'i_plant')[v], 1, 8)
            R.put(('i_floorlamp', 'i_plant', 'i_plant', 'i_shoes')[v], 13, 8)
            R.walls([P4[seed % 4], 'i_clock', 'i_window_curtain'], 2)
    elif kind in ('church', 'chapel'):
        big_ = kind == 'church'
        R = mk(21 if big_ else 11, 17 if big_ else 10)
        R.box()
        cx_ = (21 if big_ else 11) // 2
        R.exit(cx_)
        R.put('i_altar', cx_, 4) or R.put('i_lectern', cx_, 4)
        R.put('i_candles', cx_ - 2, 4)
        R.put('i_candles', cx_ + 2, 4)
        if big_:
            R.put('i_lectern', cx_ + 4, 5)
            R.hang('i_banner_red', 3, 2)
            R.hang('i_banner_blue', 17, 2)
            R.grid((2, 7, 8, 13), 'i_pew', 4, 2, mx=0, my=0)
            R.grid((12, 7, 18, 13), 'i_pew', 4, 2, mx=0, my=0)
            R.put('i_plant', 1, 14)
            R.put('i_plant', 19, 14)
            R.putl('i_bench_in', 1, 4)
            R.put('i_stairs', 18, 3)                        # up into the tower
        else:
            R.putl('i_pew', 1, 6)
            R.putl('i_pew', 7, 6)
            R.put('i_plant', 1, 3)
    elif kind == 'mill':                                     # the round room at the foot of the windmill
        R = mk(13, 13, windows=False)
        R.octagon(2)
        R.exit()
        R.back('mid', ['i_gears', 'i_stairs'])
        R.putl('i_gears', 5, 7)
        R.side('main', 'L', ['i_sacks', 'i_sacks', 'barrel'], 6, 9)
        R.side('main', 'R', ['i_sacks', 'crate'], 6, 9)
        R.put('hay', 2, 10)
        R.put('i_sacks', 10, 10)
        R.walls(['i_torch_in', 'i_torch_in'], 2)
    elif kind == 'ferrylounge':                              # low saloon under the wheelhouse
        R = mk(21, 15, mat_='white', floor_='f_wood')
        R.box()
        R.exit()
        R.back('main', ['i_kitchen', 'i_counter_long', 'i_cupboard', 'i_cooler'])
        R.rug('i_rug_teal', 10, 9)
        R.putl('i_duel', 9, 8)
        R.put(R.v('i_chair', 'n'), 9, 9, solid=False)
        R.put(R.v('i_chair', 'n'), 10, 9, solid=False)
        seat = R.pick('i_sofa_blue', 'i_seats', 'i_pew')       # padded blue benches (the lounge text says so)
        R.grid((1, 6, 7, 12), seat, 4, 2, mx=0, my=0)
        R.grid((13, 6, 19, 12), seat, 4, 2, mx=0, my=0)
        R.scatter(['crate', 'stack', 'i_sacks', 'crate'], 5)
        R.walls(['i_map', 'i_clock', 'i_notice'], 2)
    else:                                                    # cave
        R = mk(22, 15, windows=False)
        R.cave()
        R.exit()
        R.scatter(['i_stalag', 'rock', 'i_crystal', 'i_stalag', 'lava_rock', 'i_crystal', 'rock_big', 'i_stalag'], 9)
        fc = sorted(p for p in R.F if p not in R.used and p not in R.keep)
        R.rnd.shuffle(fc)
        k = 0
        for x, y in fc:
            if k < 6 and R.put(('i_stalag', 'rock', 'i_crystal', 'shard')[k % 4], x, y):
                k += 1
        any(R.put('i_chest', x_, y_) for x_, y_ in sorted(R.F, key=lambda c_: (abs(c_[0] - 5) + abs(c_[1] - 6), c_)) if (x_, y_ - 1) not in R.F) or R.put('crate', 5, 6)   # the chest stands at the rock wall, not out on the floor
        R.walls(['i_torch_in', 'i_torch_in'], 2)
        if not R.has('i_torch_in'):
            R.put('torch', 8, 5)
            R.put('torch', 14, 5)
    rooms2.dress(R, kind, name, rid)
    R.clean = True                                           # what is set into the open floor now stands only where its picture has room (Room.put)
    if rid in __import__('rooms3').BUNGALOW and name != 'bungalow7':
        __import__('rooms3').bungalow(R, rid, flip)
    else:
        __import__('rooms3').dense(R, kind, name, rid)
    return R.done(flip)
