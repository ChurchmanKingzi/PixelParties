# -*- coding: utf-8 -*-
"""Round 5, package C: packs the new campus pieces below everything older (as w6_home.extend does), without a cache —
the pieces are few and quick, and their sources (c5_*.py) are not part of the key of the older caches.

    c5_marks    the founder's fountain of the Quad (cut into upright slices, so that a figure is hidden only where it
                really stands behind it), what replaced it elsewhere, what replaced the small wells, one landmark per
                road map
    c5_flags    the masts of all flags (they replace the older sprites of the same name) and the frames of their cloth;
                round 6: every cloth of the maps (the banners of the arena and indoors, the crowd's flags, the house flag)
    c5_holo     the holo duel tables of the Trial Domes
    c5_people   (through w9_duel) the students at the open-air tables; here only the frames of their idle move

NAMES: the new sprites (export.py numbers them last).  ANIM: {sprite: [[kind, frames' sprite, dx, dy, fw, fh, frames, (flag: beats to a picture)]]} with
dx from the sprite's anchor (bottom centre), dy from its top row — world.json › c5.alt, drawn by map-anim.js.  A frames' sprite is named
<base>~<x> and lies on the sheet of its base (sheets.py), so the game needs no second picture for it."""
import math
import objects, m3
from pal import Img, OUTLINE
import c5_marks, c5_flags, c5_holo

NAMES = set()
ANIM = {}
FOUNT = {}
OLA_N = 8                                                     # pictures of one wave through a stretch of the crowd
WIPE = []                                                     # pixels of the sheet that extend() clears (cloths lifted off their masts)


def _mirror(s):
    fl = Img(s.w, s.h)
    for y in range(s.h):
        for x in range(s.w):
            c = s.get(x, y)
            if c is not None and c[3]:
                fl.p(s.w - 1 - x, y, c)
    return fl


def collect(sheet, meta):
    """-> [(name, Img, foot, flat, cast?)]"""
    S, anim = [], {}
    S += c5_marks.sprites()
    sl = c5_marks.fountain_slices()
    for n, im, dy, top in sl:
        S.append((n, im, (0, 0), False, False))
    F = c5_marks.FOUNT
    FOUNT.clear()
    FOUNT.update({'slices': {n: [i * 16, top] for i, (n, im, dy, top) in enumerate(sl)}, 'dy': [dy for n, im, dy, top in sl],
                  'e1': list(F['e1']), 'e2': list(F['e2']), 'e3': list(F['e3']), 'wall2': F['wall2'], 'e4': list(F['e4']), 'wall4': F['wall4'], 'spouts': [round(a, 4) for a in F['spouts']],
                  'W': F['W'], 'cx': F['cx'], 'base': F['base']})
    fs, fa = c5_flags.sprites()
    S += [(n, im, foot, False, c) for n, im, foot, c in fs]
    anim.update(fa)
    for n in ('arena', 'arena_live', 'arena_crowd'):
        if n in meta:
            m = meta[n]
            rows = c5_flags.arena_flags(sheet.im.crop((m[0], m[1], m[0] + m[2], m[1] + m[3])))
            assert len(rows) == 18, 'the masts of %s were not found' % n
            anim[n] = rows
    del WIPE[:]
    cut = lambda n: sheet.im.crop((meta[n][0], meta[n][1], meta[n][0] + meta[n][2], meta[n][1] + meta[n][3]))
    for n, ramps, rows, amp, k, sag in c5_flags.LIFT:         # round 5b: cloths that were painted into older sprites
        if n not in meta:
            continue
        r = c5_flags.lift(cut(n), ramps, rows, amp, k, sag)
        assert r, 'no cloth found in %s' % n
        st, fw, fh, dx, dy, wipe = r
        if n in c5_flags.BIGGER:                              # round 6: a bigger cloth, drawn anew, at the same hoist
            w2, h2, fn2, amp2, k2 = c5_flags.BIGGER[n]
            y_old = dy + int(math.ceil(amp)) + 1
            st, fw, fh, A2 = c5_flags.strip(w2, h2, fn2, amp2, k2)
            dy = y_old - 1 - A2
        S.append((n + '~f', st, (0, 0), False, False))
        anim.setdefault(n, []).append(['flag', n + '~f', dx, dy, fw, fh, c5_flags.FRAMES])
        WIPE.extend((meta[n][0] + x, meta[n][1] + y) for x, y in wipe)
    for n, ramps, (bx0, by0, bx1), hoist, amp, hem in c5_flags.HANG:   # round 6: the cloths indoors come off rod and staff and sway
        if n not in meta:
            continue
        cloth, wipe = c5_flags.pick(cut(n), ramps, bx0, by0, bx1)
        assert cloth, 'no cloth found in %s' % n
        if hoist:                                             # a flag on a stand: its cloth is drawn anew, wider, at the same hoist
            u0_, v0_ = min(p[0] for p in cloth), min(p[1] for p in cloth)
            cloth = dict(((u0_ + u, v0_ + v), q) for (u, v), q in c5_flags.stand_cloth(ramps[0]).items())
            st, fw, fh, pad, top = c5_flags.drape(cloth)
        else:
            st, fw, fh, pad, top = c5_flags.hang(cloth, amp, 0.3, hem, hoist)
        S.append((n + '~f', st, (0, 0), False, False))
        anim.setdefault(n, []).append(['flag', n + '~f', min(p[0] for p in cloth) - pad, min(p[1] for p in cloth) - top, fw, fh, c5_flags.FRAMES, c5_flags.INDOOR_SLOW])
        WIPE.extend((meta[n][0] + x, meta[n][1] + y) for x, y in wipe)
    if 'ship_deckhouse' in meta:                              # the ferry's house flag: from the truck of the mast, out to starboard
        tr = c5_flags.mast_truck(cut('ship_deckhouse'))
        assert tr, 'the truck of the ferry\'s mast was not found'
        st, fw, fh, A = c5_flags.strip(15, 7, c5_flags._house, 1.5, 0.5)
        S.append(('ship_deckhouse~f', st, (0, 0), False, False))
        anim.setdefault('ship_deckhouse', []).append(['flag', 'ship_deckhouse~f', tr[0] + 1, tr[1] + 1 - A, fw, fh, c5_flags.FRAMES])
    for n, rows in sorted(c5_marks.CLOTH.items()):            # ribbons and pennants of the landmarks (their sprites keep the post only)
        for i, (st, fw, fh, dx, dy) in enumerate(rows):
            S.append(('%s~f%d' % (n, i), st, (0, 0), False, False))
            anim.setdefault(n, []).append(['flag', '%s~f%d' % (n, i), dx, dy, fw, fh, c5_flags.FRAMES])
    if 'arena' in meta:
        import big, w7_arena
        ban = {}
        for col in sorted(set(c for c, bx, by in big.arena_banners())):   # the entrance banners: free on their rods
            st, fw, fh, pad, top = c5_flags.hang(c5_flags.banner_cloth(col), 2.6, 0.13, 1.4)
            S.append(('arena~ban_' + col, st, (0, 0), False, False))
            ban[col] = (fw, fh, pad, top)
        fan = {}
        for c in c5_flags.FAN:
            st, fw, fh, A = c5_flags.fan_strip(c)
            if m3.PHASE >= 3:                                 # they fly in the floodlight: marked like the crowd itself (w7_arena.mark), so they keep the day's colours
                for y in range(st.h):
                    for x in range(st.w):
                        q = st.px[x, y]
                        if q[3] and tuple(q[:3]) != tuple(OUTLINE)[:3]:
                            st.px[x, y] = (q[0], q[1], q[2] ^ 1, 255)
            S.append(('arena~fan_' + c, st, (0, 0), False, False))
            fan[c] = (fw, fh, A)
        spread = w7_arena.cloths()                            # the cloths over the top rows of the stands, in the arena's own picture
        for n in ('arena', 'arena_live', 'arena_crowd'):
            if n not in meta:
                continue
            crop = cut(n)
            ox, oy = c5_flags.arena_offset(crop)
            anim[n] += [['flag', 'arena~ban_' + col, bx + ox - ban[col][2], by + oy - ban[col][3], ban[col][0], ban[col][1], c5_flags.FRAMES] for col, bx, by in big.arena_banners()]
            for i, (pts, upright) in enumerate(spread):
                st, fw, fh, x0, y0 = c5_flags.waved(crop, [(x + ox, y + oy) for x, y in pts], upright)
                S.append(('%s~w%d' % (n, i), st, (0, 0), False, False))
                anim[n].append(['flag', '%s~w%d' % (n, i), x0, y0, fw, fh, c5_flags.FRAMES])
            if n == 'arena_crowd':
                sticks = c5_flags.fan_sticks(crop)
                assert 20 <= len(sticks) <= 40, 'the sticks of the crowd\'s flags were not found (%d)' % len(sticks)
                anim[n] += [['flag', 'arena~fan_' + c, x, y - fan[c][2], fan[c][0], fan[c][1], c5_flags.FRAMES] for x, y, c in sticks]
                # the crowd itself moves now and then: a wave runs through a stretch of the ranks (c5_flags.ola)
                people = [(x + ox, y + oy) for x, y in w7_arena.people()]
                for i, (bx, by, bw, bh) in enumerate(w7_arena.ola_boxes(8, 96, 28)):   # round 7: whole blocks of the ranks, not a patch of them
                    st = c5_flags.ola(crop, people, bx + ox, by + oy, bw, bh, OLA_N)
                    S.append(('%s~o%d' % (n, i), st, (0, 0), False, False))
                    anim[n].insert(i, ['ola', '%s~o%d' % (n, i), bx + ox, by + oy, bw, bh, OLA_N, 40 + (i * 13) % 24])   # first in the list: flags and cloths are drawn over them
    hs, ha = c5_holo.sprites()
    S += [(n, im, foot, False, False) for n, im, foot in hs]
    anim.update(ha)
    import w9_duel
    from c5_people import sitter, SEAT
    for g in range(1, w9_duel.PLAYED + 1):                    # the players at the stone tables: the arm out over the mat
        n = 'duel_table_p%d' % g
        if n not in meta:
            continue
        a, b = sitter(g * 2 - 1, lay=True), _mirror(sitter(g * 2, lay=True))
        S += [(n + '~a', a, (0, 0), False, False), (n + '~b', b, (0, 0), False, False)]
        anim[n] = [['lay', n + '~a', 0, 42 - SEAT, a.w, a.h, 0], ['lay', n + '~b', w9_duel.TW - b.w, 42 - SEAT, b.w, b.h, 1]]
    from c5_people import stander
    have = set(s[0] for s in S) | set(meta)
    for i in range(1, w9_duel.FANS + 1):                      # those who stand and watch: they lift the head now and then
        n = 'duel_fan_%d' % i
        if n not in have:
            continue
        p = stander(i, back=i > 2)
        wd = [sum(1 for x in range(p.w) if p.get(x, y)[3]) for y in range(12)]
        R = next((y for y in range(11) if wd[y + 1] < wd[y]), 6)   # down to the widest row of the head: one row more of it, and nothing of the still figure shows beside it
        st = Img(p.w * 2, R + 1)
        for y in range(R + 1):
            for x in range(p.w):
                c = p.get(x, y)
                if c[3]:
                    st.p(p.w + x, y, c)
        S.append((n + '~i', st, (0, 0), False, False))
        anim.setdefault(n, []).append(['cyc', n + '~i', 0, -1, p.w, R + 1, 2, 800 + i * 90])
    ANIM.clear(); ANIM.update(anim)
    return S


def extend(sheet, meta_):
    S = collect(sheet, meta_)
    packed = []
    for n, im, foot, flat, cst in S:
        ax = im.w // 2
        if cst and not flat:
            im = objects.cast(im)
        packed.append((n, im, foot, flat, ax))
        if n not in meta_:
            NAMES.add(n)
    W = sheet.w
    x = rowh = 0
    y = sheet.h
    pos = {}
    for n, im, foot, flat, ax in sorted(packed, key=lambda s: (-s[1].h, s[0])):
        assert im.w + 1 <= W
        if x + im.w + 1 > W:
            x = 0
            y += rowh + 1
            rowh = 0
        pos[n] = (x, y)
        x += im.w + 1
        rowh = max(rowh, im.h)
    out = Img(W, y + rowh + 1)
    out.im.paste(sheet.im, (0, 0))
    out.px = out.im.load()
    for x, y in WIPE:
        out.px[x, y] = (0, 0, 0, 0)
    meta_ = dict(meta_)
    for n, im, foot, flat, ax in packed:
        out.im.paste(im.im, pos[n])
        meta_[n] = [pos[n][0], pos[n][1], im.w, im.h, foot[0], foot[1], 1 if flat else 0, 0, ax, None, None]
    for base, rows in ANIM.items():                           # x from the anchor: the same at every time of day (a shadow, or the arena's margin, widens the sprite)
        for r in rows:
            r[2] -= meta_[base][8]
    out.px = out.im.load()
    return out, meta_


def data():
    """world.json › c5 (after extend)"""
    return {'alt': ANIM, 'fount': FOUNT}
