# -*- coding: utf-8 -*-
"""Round 5, package C: packs the new campus pieces below everything older (as w6_home.extend does), without a cache —
the pieces are few and quick, and their sources (c5_*.py) are not part of the key of the older caches.

    c5_marks    the founder's fountain of the Quad (cut into upright slices, so that a figure is hidden only where it
                really stands behind it), what replaced it elsewhere, what replaced the small wells, one landmark per
                road map
    c5_flags    the masts of all flags (they replace the older sprites of the same name) and the frames of their cloth
    c5_holo     the holo duel tables of the Trial Domes
    c5_people   (through w9_duel) the students at the open-air tables; here only the frames of their idle move

NAMES: the new sprites (export.py numbers them last).  ANIM: {sprite: [[kind, frames' sprite, dx, dy, fw, fh, …]]} with
dx from the sprite's anchor (bottom centre), dy from its top row — world.json › c5.alt, drawn by map-anim.js.  A frames' sprite is named
<base>~<x> and lies on the sheet of its base (sheets.py), so the game needs no second picture for it."""
import objects, m3
from pal import Img
import c5_marks, c5_flags, c5_holo

NAMES = set()
ANIM = {}
FOUNT = {}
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
        S.append((n + '~f', st, (0, 0), False, False))
        anim.setdefault(n, []).append(['flag', n + '~f', dx, dy, fw, fh, c5_flags.FRAMES])
        WIPE.extend((meta[n][0] + x, meta[n][1] + y) for x, y in wipe)
    if 'ship_deckhouse' in meta:
        crop = cut('ship_deckhouse')
        box = c5_flags.house_flag(crop)
        assert box, 'the house flag of the ferry was not found'
        st, fw, fh = c5_flags.ripple(crop, box, ('blue',), 0.9, down=False, amp=1.0)
        S.append(('ship_deckhouse~f', st, (0, 0), False, False))
        anim.setdefault('ship_deckhouse', []).append(['flag', 'ship_deckhouse~f', box[0], box[1], fw, fh, c5_flags.FRAMES])
    if 'arena' in meta:
        crop = cut('arena')
        off = c5_flags.arena_offset(crop)
        ban = {}
        for i, col, bx, by in c5_flags.BANNERS:
            box = (bx + off[0], by + off[1], bx + off[0] + 14, by + off[1] + 42)
            st, fw, fh = c5_flags.ripple(crop, box, (col,), 0.45, down=True, amp=0.62, tail=1)
            S.append(('arena~ban%d' % i, st, (0, 0), False, False))
            ban[i] = (fw, fh)
        for c in c5_flags.FAN:
            S.append(('arena~fan_' + c, c5_flags.fan_strip(c), (0, 0), False, False))
        for n in ('arena', 'arena_live', 'arena_crowd'):
            if n not in meta:
                continue
            crop = cut(n)
            off = c5_flags.arena_offset(crop)
            anim[n] += [['flag', 'arena~ban%d' % i, bx + off[0], by + off[1], ban[i][0], ban[i][1], c5_flags.FRAMES] for i, col, bx, by in c5_flags.BANNERS]
            if n == 'arena_crowd':
                anim[n] += [['flag', 'arena~fan_' + c, x, y, 5, 3, c5_flags.FRAMES] for x, y, c in c5_flags.fan_flags(crop)]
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
