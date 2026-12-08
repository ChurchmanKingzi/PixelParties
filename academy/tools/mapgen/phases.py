# -*- coding: utf-8 -*-
"""Chipsets by time of day. Five object atlases (cut into the game's sheets by sheets.py afterwards; the shadows are rendered per phase: morning, midday, afternoon, evening,
night) and three palettes (day, dusk, night) for objects and ground. The dusk and night sheets are the day sheets
recoloured colour by colour, so every tile and sprite keeps its exact pixels; lights (lava, flames, lamp heads) keep
their colour, and window glass turns to lit windows.
usage: python3 phases.py dist"""
import sys, os, json, subprocess
import numpy as np
from PIL import Image
from pal import RAMP

out = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
PAL = ['day', 'day', 'day', 'dusk', 'night']
EMIT = set(tuple(c) for k in ('lava', 'yellow') for c in RAMP[k]) | set(tuple(c) for c in RAMP['gold'][2:]) | {tuple(RAMP['orange'][3])}
GLASS = [tuple(c) for c in RAMP['glass']]
LIT = {'night': [(122, 90, 28), (220, 176, 64), (246, 220, 120), (255, 242, 176)], 'dusk': [None, None, (246, 200, 110), (255, 236, 170)]}
import w7_arena as _w7a
FLOOD = _w7a.flood_colours()                              # marked colours of what the arena's floodlights reach: they keep the day's colour
assert not (set(FLOOD) & set(tuple(c) for k in RAMP for c in RAMP[k]))


def shade(c, pal):
    r, g, b = c
    if pal == 'day':
        return c
    if c in GLASS and LIT[pal][GLASS.index(c)]:
        return LIT[pal][GLASS.index(c)]
    if c in FLOOD:
        return FLOOD[c]
    if c in EMIT:
        return c
    if pal == 'dusk':
        r, g, b = r * 1.04 + 10, g * 0.86 + 4, b * 0.80 + 18
        if 0.3 * r + 0.59 * g + 0.11 * b < 90:
            r, g, b = r * 0.8 + 14, g * 0.8 + 8, b * 0.8 + 18
    else:
        r, g, b = r * 0.34 + 6, g * 0.42 + 12, b * 0.58 + 30
    return (int(max(0, min(255, r))), int(max(0, min(255, g))), int(max(0, min(255, b))))


def recolour(im, pal):
    if pal == 'day':
        return im
    a = np.array(im.convert('RGBA'))
    flat = a.reshape(-1, 4)
    key = (flat[:, 0].astype(np.uint32) << 16) | (flat[:, 1].astype(np.uint32) << 8) | flat[:, 2]
    uniq, inv = np.unique(key, return_inverse=True)
    lut = np.array([shade((int(k >> 16), int((k >> 8) & 255), int(k & 255)), pal) for k in uniq], dtype=np.uint8)
    flat[:, :3] = lut[inv]
    return Image.fromarray(flat.reshape(a.shape), 'RGBA')


W = json.load(open(os.path.join(out, 'world.json'), encoding='utf-8'))
names = W['names']
metas = []
for p in range(5):
    env = dict(os.environ, CALDERA_PHASE=str(p))
    tmp = os.path.join(out, '_p%d' % p)
    code = ("import objects, json; sh, m = objects.atlas(); sh.im.save(%r + '.png', compress_level=1); json.dump(m, open(%r + '.json', 'w'))" % (tmp, tmp))
    subprocess.run([sys.executable, '-c', code], cwd=here, env=env, check=True)
    m = json.load(open(tmp + '.json'))
    assert set(names) <= set(m), 'sprites missing in phase %d' % p
    metas.append([m[n] for n in names])
    if p != 2:                                         # phase 2 is export.py's objects.png; sheets.py cuts these atlases up, so they are saved fast, not small
        recolour(Image.open(tmp + '.png'), PAL[p]).save(os.path.join(out, 'objects_p%d.png' % p), compress_level=1)
    os.remove(tmp + '.png'); os.remove(tmp + '.json')
    print('phase', p, PAL[p])
g = Image.open(os.path.join(out, 'ground.png'))
for pal in ('day', 'dusk', 'night'):
    recolour(g, pal).save(os.path.join(out, 'ground_%s.png' % pal))
W['ometaP'] = metas
W['palOf'] = PAL
json.dump(W, open(os.path.join(out, 'world.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('world.json', os.path.getsize(os.path.join(out, 'world.json')) // 1024, 'KB')
