# -*- coding: utf-8 -*-
"""The fourth group of the object sheet: the buildings (w4_buildings) and props (w4_props) of the port's districts.
They are packed below the older sprites, so no older sprite moves, and cached on their own (keyed by the content of
their sources), so that work on them never re-renders the older groups."""
import os, glob, pickle, hashlib, tempfile
import m3
from pal import RAMP
from pal import Img

NAMES = set()
SOURCES = ('w4_kit.py', 'w4_buildings.py', 'w4_props.py', 'w4_atlas.py')


def _sprites():
    import objects as O
    S = {}

    def reg(name, im, foot=(1, 1), flat=False, door=False, ax=None, cast=True):
        S[name] = {'im': im, 'foot': foot, 'flat': flat, 'door': door, 'ax': ax, 'cast': cast}
    here = os.path.dirname(os.path.abspath(__file__))
    import w4_buildings
    w4_buildings.register(reg)
    if os.path.exists(os.path.join(here, 'w4_props.py')):
        import w4_props
        w4_props.register(reg)
    dk = RAMP['dark'][1]
    for name, sp in S.items():
        im = sp['im']
        px = im.im.load()
        marks = [(x, y) for y in range(im.h) for x in range(im.w) if px[x, y] == m3.SHADOW]
        if marks:
            for x, y in marks:
                px[x, y] = (dk[0], dk[1], dk[2], 255) if (x + y) % 2 == 0 else (0, 0, 0, 0)
            im.px = px
        elif not sp['flat'] and sp['cast']:
            w0 = im.w
            sp['im'] = O.cast(im)
            if sp['ax'] is None:
                sp['ax'] = w0 // 2
        if sp['ax'] is None:
            sp['ax'] = im.w // 2
    return S


def extend(sheet, meta):
    here = os.path.dirname(os.path.abspath(__file__))
    hk = hashlib.md5()
    for f in SOURCES:
        p = os.path.join(here, f)
        if os.path.exists(p):
            hk.update(f.encode()); hk.update(open(p, 'rb').read())
    key = hk.hexdigest()
    cdir = os.environ.get('MAPGEN_CACHE') or os.path.join(tempfile.gettempdir(), 'pa-mapgen-cache')
    cf = os.path.join(cdir, 'atlas4_cache_%d.pkl' % m3.PHASE)
    c = None
    if os.path.exists(cf):
        try:
            c = pickle.load(open(cf, 'rb'))
            if c['key'] != key:
                c = None
        except Exception:
            c = None
    from PIL import Image
    if c is None:
        S = _sprites()
        c = {'key': key, 'chim': {n: v for n, v in m3.CHIM.items() if n in S},
             'sp': [(n, s['im'].w, s['im'].h, s['im'].im.tobytes(), s['foot'], s['flat'], s['door'], s['ax']) for n, s in S.items()]}
        os.makedirs(cdir, exist_ok=True)
        pickle.dump(c, open(cf, 'wb'))
    m3.CHIM.update(c['chim'])
    W = sheet.w
    x = rowh = 0
    y = sheet.h
    pos = {}
    for n, w, h, data, foot, flat, door, ax in sorted(c['sp'], key=lambda s: (-s[2], s[0])):
        if x + w + 1 > W:
            x = 0
            y += rowh + 1
            rowh = 0
        pos[n] = (x, y)
        x += w + 1
        rowh = max(rowh, h)
    out = Img(W, y + rowh + 1)
    out.im.paste(sheet.im, (0, 0))
    meta = dict(meta)
    for n, w, h, data, foot, flat, door, ax in c['sp']:
        out.im.paste(Image.frombytes('RGBA', (w, h), data), pos[n])
        meta[n] = [pos[n][0], pos[n][1], w, h, foot[0], foot[1], 1 if flat else 0, 1 if door else 0, ax, None, None]
        NAMES.add(n)
    out.px = out.im.load()
    return out, meta
