# -*- coding: utf-8 -*-
"""Chipsets by time of day. Five object atlases (cut into the game's sheets by sheets.py afterwards; the shadows are rendered per phase: morning, midday, afternoon, evening,
night) and three palettes (day, dusk, night) for objects and ground. The dusk and night sheets are the day sheets
recoloured colour by colour, so every tile and sprite keeps its exact pixels; lights (lava, flames, lamp heads) keep
their colour, and window glass turns to lit windows.
usage: python3 phases.py dist"""
import sys, os, json, re, subprocess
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
import c5_marks as _c5m
BRONZE_NIGHT = _c5m.NIGHT
FLOOD = _w7a.flood_colours()                              # marked colours of what the arena's floodlights reach: they keep the day's colour
assert not (set(FLOOD) & set(tuple(c) for k in RAMP for c in RAMP[k]))


# Round 6: a colour that CAN be a light is not one everywhere. Lava always glows. The yellows, the light golds and the
# light orange are also paint and cloth (awnings, parasols, a market stall, whole yellow houses, flowers): at dusk and at
# night they keep their light only where they ARE a light -
#   in a sprite that is one (LIGHTS: lamps, lanterns, fires, the lighthouse, glowing rock ...), all of it;
#   elsewhere in spots of at most SPOT pixels (the lamp by a door, a lit sign), unless the sprite is cloth or a plant (DULL);
#   never on the ground sheet.
# Everything else darkens with the rest of the picture.
SOFT = (set(tuple(c) for c in RAMP['yellow']) | set(tuple(c) for c in RAMP['gold'][2:]) | {tuple(RAMP['orange'][3])}) - set(tuple(c) for c in RAMP['lava'])
LIGHTS = re.compile(r'(lamp|lantern|torch|bonfire|fire|brazier|candle|glow|lighthouse|beacon|lava|rim_crack|spectral|shrine|holo|i_spot|i_lens|sconce|candelabra|stove|kachel|forge|i_tv|i_win_|jukebox|scoreboard|arena)')
DULL = re.compile(r'(stall|parasol|towel|tent|flag|banner|~ban|clothesline|bed_|beach_ball|swim_ring|deckchair|buoy|flowers|planter|mushroom|bush|tree|hedge|tubs|cart|rug|curtain|umbrella|scarecrow|beehive|honeycart)')
SPOT = 12


def shade(c, pal, soft=True):
    """soft: the yellows keep their light (False: they are paint or cloth here and darken like everything else)."""
    r, g, b = c
    if pal == 'day':
        return c
    if c in GLASS and LIT[pal][GLASS.index(c)]:
        return LIT[pal][GLASS.index(c)]
    if c in FLOOD:
        return FLOOD[c]
    if c in EMIT and (soft or c not in SOFT):
        return c
    if pal == 'night' and c in BRONZE_NIGHT:               # the founder's bronze keeps a rest of its gold and a light edge
        return BRONZE_NIGHT[c]
    if pal == 'dusk':
        k = max(0.0, min(1.0, (0.3 * r + 0.59 * g + 0.11 * b - 95) / 45.0))   # light stone, plaster and paving take a muted warm
        r, g, b = (r * (1.04 - 0.08 * k) + 10 - 4 * k,     # tone (the general tint turned the Quad's flags salmon pink); it
                   g * (0.86 - 0.01 * k) + 4 + 2 * k,      # sets in between a brightness of 95 and 140, so no ramp breaks
                   b * (0.80 - 0.04 * k) + 18 - 2 * k)
        if 0.3 * r + 0.59 * g + 0.11 * b < 90:
            r, g, b = r * 0.8 + 14, g * 0.8 + 8, b * 0.8 + 18
    else:
        r, g, b = r * 0.34 + 6, g * 0.42 + 12, b * 0.58 + 30
    return (int(max(0, min(255, r))), int(max(0, min(255, g))), int(max(0, min(255, b))))


def lights(a, meta):
    """-> mask of the pixels of an object atlas (array) whose yellow is a light, see above. meta: name -> [x, y, w, h, ...]."""
    soft = np.zeros(a.shape[:2], bool)
    for c in SOFT:
        soft |= (a[:, :, 0] == c[0]) & (a[:, :, 1] == c[1]) & (a[:, :, 2] == c[2])
    soft &= a[:, :, 3] > 0
    keep = np.zeros(a.shape[:2], bool)
    for n, m in meta.items():
        x0, y0, w, h = m[0], m[1], m[2], m[3]
        sub = soft[y0:y0 + h, x0:x0 + w]
        if not sub.any():
            continue
        if LIGHTS.search(n):
            keep[y0:y0 + h, x0:x0 + w] |= sub
            continue
        if DULL.search(n):
            continue
        seen = np.zeros(sub.shape, bool)
        for y, x in zip(*np.nonzero(sub)):
            if seen[y, x]:
                continue
            st, comp = [(y, x)], [(y, x)]
            seen[y, x] = True
            while st:
                cy, cx = st.pop()
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and sub[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True
                            st.append((ny, nx))
                            comp.append((ny, nx))
            if len(comp) <= SPOT:
                for cy, cx in comp:
                    keep[y0 + cy, x0 + cx] = True
    return keep


SUNSHADE = tuple(RAMP['dark'][1])                          # the dither of a cast shadow (objects.atlas, cast)


def recolour(im, pal, meta=None, night=False):
    """meta: the sprites of an object atlas (then the yellows are lights only where lights() says so; without it, the
    ground sheet: nowhere). night: the sun's cast shadows go - the loose dither on open ground; what lies against the
    piece itself stays as the dark at its foot."""
    if pal == 'day':
        return im
    a = np.array(im.convert('RGBA'))
    if night:
        sh = (a[:, :, 0] == SUNSHADE[0]) & (a[:, :, 1] == SUNSHADE[1]) & (a[:, :, 2] == SUNSHADE[2]) & (a[:, :, 3] > 0)
        op = np.pad(a[:, :, 3] > 0, 1)
        lone = sh & ~op[:-2, 1:-1] & ~op[2:, 1:-1] & ~op[1:-1, :-2] & ~op[1:-1, 2:]
        a[lone] = 0
    keep = lights(a, meta).reshape(-1) if meta is not None else None
    flat = a.reshape(-1, 4)
    key = (flat[:, 0].astype(np.uint32) << 16) | (flat[:, 1].astype(np.uint32) << 8) | flat[:, 2]
    uniq, inv = np.unique(key, return_inverse=True)
    cols = [(int(k >> 16), int((k >> 8) & 255), int(k & 255)) for k in uniq]
    lut = np.array([shade(c, pal) for c in cols], dtype=np.uint8)
    dull = np.array([shade(c, pal, False) for c in cols], dtype=np.uint8)
    out = dull[inv]
    if keep is not None:
        out[keep] = lut[inv][keep]
    flat[:, :3] = out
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
        recolour(Image.open(tmp + '.png'), PAL[p], m, p == 4).save(os.path.join(out, 'objects_p%d.png' % p), compress_level=1)
    os.remove(tmp + '.png'); os.remove(tmp + '.json')
    print('phase', p, PAL[p])
g = Image.open(os.path.join(out, 'ground.png'))
for pal in ('day', 'dusk', 'night'):
    recolour(g, pal).save(os.path.join(out, 'ground_%s.png' % pal))
W['ometaP'] = metas
W['palOf'] = PAL
json.dump(W, open(os.path.join(out, 'world.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('world.json', os.path.getsize(os.path.join(out, 'world.json')) // 1024, 'KB')
