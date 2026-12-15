# -*- coding: utf-8 -*-
"""Chipsets by time of day. Five object atlases (cut into the game's sheets by sheets.py afterwards; the shadows are rendered per phase: morning, midday, afternoon, evening,
night) and three palettes (day, dusk, night) for objects and ground. The dusk and night sheets are the day sheets
recoloured colour by colour, so every tile and sprite keeps its exact pixels; lights (lava, flames, lamp heads) keep
their colour, and window glass turns to lit windows.
usage: python3 phases.py dist"""
import sys, os, json, re, subprocess, math
import numpy as np
from PIL import Image
from pal import RAMP

out = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
PAL = ['day', 'day', 'day', 'dusk', 'night']
EMIT = set(tuple(c) for k in ('lava', 'yellow') for c in RAMP[k]) | set(tuple(c) for c in RAMP['gold'][2:]) | {tuple(RAMP['orange'][3])}
GLASS = [tuple(c) for c in RAMP['glass']]
PLANKS = set(tuple(c) for c in RAMP['plank'])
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
SPOT_MIN = 4                                              # round 7: ... and of at least so many: one to three yellow pixels on a house front are a flower in a window box or a
                                                          # speck of texture, not a lamp - at night they stood beside the lit windows as stray yellow dots
PLASTER = tuple(RAMP['orange'][3])                          # ... and not of this one colour alone: it is the speckle of ocher plaster and brick
YELLOW = set(tuple(c) for c in RAMP['yellow'])              # (dashes of 4 to 12 pixels all over the town's house fronts); a lamp has a yellow in it
STALL_GLOW = {'night': (8, 13), 'dusk': (5, 9)}             # the stalls' lanterns: radius of full light, of every other pixel
LANTERN = set(tuple(c) for c in RAMP['lava'][2:])


def stall_light(day, out, meta, pal):
    """The light of a market stall's lantern (f3_c.m_stall) on the stall itself: round the lantern the cloth, the wares and
    the counter take the dusk's warm tone instead of the night's (at dusk: the day's), in three dithered rings.
    day: the atlas in the day's colours, out: the recoloured one (changed in place)."""
    r0, r1 = STALL_GLOW[pal]
    for n, m in meta.items():
        if not n.startswith('stall_'):
            continue
        x0, y0, w, h = m[0], m[1], m[2], m[3]
        sub = day[y0:y0 + h, x0:x0 + w]
        lit = np.zeros(sub.shape[:2], bool)
        for c in LANTERN:
            lit |= (sub[:, :, 0] == c[0]) & (sub[:, :, 1] == c[1]) & (sub[:, :, 2] == c[2]) & (sub[:, :, 3] > 0)
        if not lit.any():
            continue
        ys, xs = np.nonzero(lit)
        cy, cx = ys.mean(), xs.mean()
        for y in range(max(0, int(cy - r1 - 1)), min(h, int(cy + r1 + 2))):
            for x in range(max(0, int(cx - r1 - 1)), min(w, int(cx + r1 + 2))):
                c = tuple(int(v) for v in sub[y, x, :3])
                if not sub[y, x, 3] or c == SUNSHADE or lit[y, x]:
                    continue
                d = math.hypot(x - cx, (y - cy) * 1.3)
                if d <= r0 or (d <= r1 and (x + y) % 2 == 0):
                    r, g, b = shade(c, 'dusk', False)       # the evening's tone, warmer still: lamplight, not daylight
                    out[y0 + y, x0 + x, :3] = (min(255, int(r * 1.04)), int(g * 0.9), int(b * 0.68))


def shade(c, pal, soft=True, damp=False):
    """soft: the yellows keep their light (False: they are paint or cloth here and darken like everything else).
    damp: an object's colour (the ground sheet's water keeps its night blue)."""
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
        blue = b - (r + min(r, g)) / 2.0 if damp else 0    # round 7: the night tint keeps most of the blue channel, so blue paint and
        r, g, b = r * 0.34 + 6, g * 0.42 + 12, b * 0.58 + 30   # cloth (awnings, blue roofs, parasols) stayed as loud as by day while
        if not damp and c in PLANKS:                       # round 8: the ground's planks (jetties, boardwalks) sank to a grey darker
            r, g, b = r * 1.3 + 8, g * 1.22 + 2, b * 1.12      # than the quay beside them and read as a black hole: they keep a warm rest
        if blue > 45:                                      # every other colour sank: a strongly blue or teal colour loses up to 36 % of
            k = min(1.0, (blue - 45) / 55.0)               # its blue and a little green - still blue, as dark as its neighbours
            g, b = g * (1 - 0.16 * k), b * (1 - 0.36 * k)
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
            if SPOT_MIN <= len(comp) <= SPOT and any(tuple(int(v) for v in a[y0 + cy, x0 + cx, :3]) in YELLOW for cy, cx in comp):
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
    lut = np.array([shade(c, pal, True, meta is not None) for c in cols], dtype=np.uint8)
    dull = np.array([shade(c, pal, False, meta is not None) for c in cols], dtype=np.uint8)
    out = dull[inv]
    if keep is not None:
        out[keep] = lut[inv][keep]
    res = flat.copy()
    res[:, :3] = out
    res = res.reshape(a.shape)
    if meta is not None:
        stall_light(a, res, meta, pal)
    return Image.fromarray(res, 'RGBA')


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


def soft_shade(gim, pal):
    """Round 8: a cast shadow is a 1:1 dither of one dark colour. On grass it reads as shade; on light paving and sand it is
    a hard checkerboard that flickers when the picture moves. The game paints the dither on a light ground tile in a darker
    tone of that tile instead (engine.js draw: softShade) - same raster, a third of the contrast. -> {'t': [tone or 0 per
    terrain], 'd': {deco index: tone or 0}}: a tone only for light tiles; a deco tile that covers its cell and is dark says 0.
    The tones are colours of the palette (RAMP), at dusk their dusk colour."""
    a = np.array(gim.convert('RGBA')).astype(np.float32)
    Tt, COLS = W['tile'], W['cols']
    ramp = sorted(set(tuple(c) for k in RAMP for c in RAMP[k]))
    tones = np.array([shade(c, pal) for c in ramp], dtype=np.float32)

    def tone(x0, y0):
        t = a[y0:y0 + Tt, x0:x0 + Tt]
        if t.shape[0] < Tt or t.shape[1] < Tt:
            return None
        op = t[:, :, 3] > 0
        if op.mean() < 0.9:
            return None                                       # it shows the ground under it: that ground decides
        c = t[:, :, :3][op].mean(axis=0)
        if 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2] < SOFT_FROM:
            return 0
        want = c * SOFT_TONE
        d = ((tones - want) ** 2 * np.array([0.3, 0.59, 0.11], dtype=np.float32)).sum(axis=1)
        r, g_, b = tones[int(d.argmin())]
        return '#%02x%02x%02x' % (int(r), int(g_), int(b))

    out = {'t': [], 'd': {}}
    for n in W['terrains']:
        v = tone(16 * Tt, W['rows'][n][0] * Tt)
        out['t'].append(v or 0)
    rows_t = max(max(r) for r in W['rows'].values()) + 1
    for k in range(rows_t * COLS, (a.shape[0] // Tt) * COLS):
        v = tone((k % COLS) * Tt, (k // COLS) * Tt)
        if v is not None:
            out['d'][str(k)] = v
    return out


SOFT_FROM, SOFT_TONE = 150, 0.66      # a ground tile lighter than this is "light"; its shadow tone: so much of its mean colour
W['softShade'] = [soft_shade(g, 'day'), soft_shade(Image.open(os.path.join(out, 'ground_dusk.png')), 'dusk')]
print('soft shade: light terrains', [n for n, v in zip(W['terrains'], W['softShade'][0]['t']) if v], 'light deco tiles', sum(1 for v in W['softShade'][0]['d'].values() if v))
W['ometaP'] = metas
W['palOf'] = PAL
W['sunshade'] = {v: list(shade(SUNSHADE, PAL[p])) for p, v in enumerate(['p0', 'p1', '', 'p3'])}   # colour of the cast shadows' dither per sheet version: sheets.py lifts them off the sprites
json.dump(W, open(os.path.join(out, 'world.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('world.json', os.path.getsize(os.path.join(out, 'world.json')) // 1024, 'KB')
