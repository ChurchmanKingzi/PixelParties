# -*- coding: utf-8 -*-
"""Pictures of the built world, drawn from world.json and the sheets exactly as the game reads them.

    python3 preview.py <dir with world.json, ground*.png, obj_*.png> <out dir> [map ids ... | --new | --all] [--phase N] [--marks]
    python3 preview.py <dir> <out dir> --world [scale]       the whole island: every map in its grid cell

--marks draws exits (yellow), doors (red), spots (cyan) and blocked cells (dark dots) over the map.
"""
import sys, os, json, base64
from PIL import Image, ImageDraw
T = 16


class Sheets:
    """The object sheets of one time of day (world.json › sheets, see sheets.py): sprite(i) -> (ometa row, picture)."""
    def __init__(self, d, W, phase=None):
        p = 2 if phase is None else phase
        self.d, self.W, self.im = d, W, {}
        self.v = ['p0', 'p1', '', 'p3', 'p4'][p]
        self.om = W['ometaP'][p] if 'ometaP' in W else W['ometa']

    def sprite(self, i):
        m = self.om[i]
        if m[11] not in self.im:
            self.im[m[11]] = Image.open(os.path.join(self.d, 'obj_%s%s.png' % (self.W['sheets'][m[11]]['id'], '_' + self.v if self.v else ''))).convert('RGBA')
        return m, self.im[m[11]].crop((m[0], m[1], m[0] + m[2], m[1] + m[3]))


def load(d, phase=None):
    W = json.load(open(os.path.join(d, 'world.json'), encoding='utf-8'))
    pal = W['palOf'][phase] if phase is not None and 'palOf' in W else 'day'
    g = Image.open(os.path.join(d, 'ground%s.png' % ('' if pal == 'day' else '_' + pal))).convert('RGBA')
    return W, g, Sheets(d, W, phase)


def grid(M, f):
    b = base64.b64decode(M[f])
    w, h = M['w'], M['h']
    if f == 'deco':
        return [[b[2 * (y * w + x)] | b[2 * (y * w + x) + 1] << 8 for x in range(w)] for y in range(h)]
    return [[b[y * w + x] for x in range(w)] for y in range(h)]


def draw(W, g, o, mid, marks=False):
    M = W['maps'][mid]
    w, h = M['w'], M['h']
    terr, deco = grid(M, 'terr'), grid(M, 'deco')
    rows = [W['rows'][t][0] for t in W['terrains']]
    im = Image.new('RGBA', (w * T, h * T), (16, 20, 40, 255))
    tv = lambda x, y: terr[min(max(y, 0), h - 1)][min(max(x, 0), w - 1)]
    for y in range(h + 1):
        for x in range(w + 1):
            c = (tv(x - 1, y - 1), tv(x, y - 1), tv(x - 1, y), tv(x, y))
            lo = min(c)
            for t in sorted(set(c)):
                m = sum(b for b, v in zip((1, 2, 4, 8), c) if v >= t)
                col = (16 + (x % 2) + 2 * (y % 2)) if m == 15 else m
                tile = g.crop((col * T, rows[t] * T, col * T + T, rows[t] * T + T))
                im.paste(tile, (x * T - 8, y * T - 8), tile)
    C = W['cols']
    for y in range(h):
        for x in range(w):
            d = deco[y][x]
            if d:
                im.alpha_composite(g.crop(((d % C) * T, (d // C) * T, (d % C) * T + T, (d // C) * T + T)), (x * T, y * T))
    om = W['ometa']
    objs = M['objs']
    flat = [q for q in objs if om[q[0]][6]]
    for n, x, y in flat:
        m, sp = o.sprite(n)
        im.paste(sp, (x - m[8], y - m[3] + (m[12] if len(m) > 12 else 0)), sp)
    for n, x, y in objs:                                   # the cast shadows: on the ground, under everything that stands ([13], sheets.py)
        m = o.om[n]
        if len(m) > 13 and m[13]:
            sx, sy, sw, sh, dx, dy = m[13]
            o.sprite(n)
            sp = o.im[m[11]].crop((sx, sy, sx + sw, sy + sh))
            im.paste(sp, (x - m[8] + dx, y - m[3] + m[12] + dy), sp)
    for n, x, y in sorted([q for q in objs if not om[q[0]][6]], key=lambda q: q[2]):
        m, sp = o.sprite(n)
        im.paste(sp, (x - m[8], y - m[3] + (m[12] if len(m) > 12 else 0)), sp)      # [12]: rows of shadow below the foot line (sheets.py)
    if marks:
        dr = ImageDraw.Draw(im)
        blk = grid(M, 'block')
        for y in range(h):
            for x in range(w):
                if blk[y][x]:
                    dr.rectangle((x * T + 6, y * T + 6, x * T + 9, y * T + 9), fill=(20, 0, 30, 255))
        for dd in M.get('doors', []):
            dr.rectangle((dd[0] * T + 2, dd[1] * T + 2, dd[0] * T + 13, dd[1] * T + 13), outline=(255, 40, 40, 255), width=2)
        for s in M.get('spots', []):
            dr.ellipse((s['x'] * T + 3, s['y'] * T + 3, s['x'] * T + 12, s['y'] * T + 12), outline=(0, 255, 255, 255), width=2)
        for p in M.get('places', []):
            dr.ellipse((p['x'] * T + 1, p['y'] * T + 1, p['x'] * T + 14, p['y'] * T + 14), outline=(255, 0, 255, 255), width=2)
    return im


def world(W, g, o, scale):
    cells = {tuple(M['grid']): k for k, M in W['maps'].items() if 'grid' in M and not M.get('inside')}
    cs, rs = max(c for c, r in cells) + 1, max(r for c, r in cells) + 1
    w, h = 70 * T // scale, 53 * T // scale
    im = Image.new('RGB', (cs * w, rs * h), (14, 30, 60))
    for (c, r), k in cells.items():
        im.paste(draw(W, g, o, k).convert('RGB').resize((w, h), Image.BOX), (c * w, r * h))
    return im


if __name__ == '__main__':
    a = sys.argv[1:]
    src, out = a[0], a[1]
    os.makedirs(out, exist_ok=True)
    rest = a[2:]
    phase = int(rest[rest.index('--phase') + 1]) if '--phase' in rest else None
    W, g, o = load(src, phase)
    if '--world' in rest:
        i = rest.index('--world')
        sc = int(rest[i + 1]) if len(rest) > i + 1 and rest[i + 1].isdigit() else 8
        world(W, g, o, sc).save(os.path.join(out, 'world.png'))
        sys.exit()
    ids = [k for k in rest if k in W['maps']]
    if '--new' in rest:
        ids = [k for k, M in W['maps'].items() if 'zone' in M]
    if '--all' in rest:
        ids = [k for k, M in W['maps'].items() if not M.get('inside')]
    sc = int(rest[rest.index('--scale') + 1]) if '--scale' in rest else 1
    for k in ids:
        im = draw(W, g, o, k, '--marks' in rest).convert('RGB')
        if sc > 1:
            im = im.resize((im.size[0] // sc, im.size[1] // sc), Image.BOX)
        im.save(os.path.join(out, '%s%s.png' % (k, '' if phase is None else '_p%d' % phase)))
