#!/usr/bin/env python3
"""Rowan ohne Haare: Grundfigur für Frisuren (Spielgestalter 7.12.2026).

Aufruf (aus dem Repo-Wurzelverzeichnis):  python3 academy/tools/rowan_bald.py [--sheet <png>]
Danach: python3 academy/tools/rowan_walk.py (Lauf-Frames, auch der Glatze) und python3 academy/tools/clothes.py (Layer).

Liest  public/academy/assets/charsets/rowan.png, rowan_jacket.png   (8 Ansichten à 18×31, Originale mit Rowans Locken)
Schreibt public/academy/assets/charsets/rowan_bald.png, rowan_jacket_bald.png  (dieselben Ansichten mit Glatze)

Die Locken werden nicht gelöscht, sondern ersetzt: wo im Original Haar war, entsteht ein Schädel (Ellipse je Ansicht,
Licht von rechts oben wie überall, 2×2-Dither zwischen den Hauttönen des Originals), dazu Ohren, Augenbrauen und ein Umriss
in dunklem Hautbraun. Die Glatze bleibt ganz innerhalb der alten Haarfläche (nichts ragt in Pixel, die im Original leer
waren, Gesicht und Kleidung bleiben unberührt). Darum ergibt Glatze + Haar-Layer (hair_default, academy/tools/clothes.py:
genau die Haarpixel des Originals) wieder pixelgenau den alten Rowan.
Ansichten: 0 S, 1 SE, 2 E, 3 NE, 4 N; 5 NW, 6 W, 7 SW sind die Spiegelungen von 3, 2, 1 (die Gesichter im Original auch).
"""
import json, math, os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CS = os.path.join(ROOT, 'public', 'academy', 'assets', 'charsets')
FW, FH, N = 18, 31, 8
hx = lambda c: '#%02x%02x%02x' % c[:3]
col = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
HAIR = {'#1e120c', '#3a2618', '#86603a', '#b08a58', '#5c3e24'}
SKIN = ['#a85c50', '#dc9c78', '#f2c49c', '#ffe2c4']       # dunkel → hell (Rowans Hauttöne)
OUTL = '#68332a'                                          # Umriss: dunkles Hautbraun (Palette)
BROW = '#3a2618'                                          # Augenbrauen: Rowans Haarfarbe
pal = {h['hex'] for h in json.load(open(os.path.join(ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']}
assert OUTL in pal, 'Umriss nicht in der Palette'   # Haut- und Haarfarben sind Rowans eigene (aus dem Charset)

# Schädel je Ansicht: Mitte (cx, cy) und Halbachsen (rx, ry) des Inneren; Ohr: Pixel → Ton (0..3 in SKIN);
# Brauen: Pixel. Licht (lx, ly) von rechts oben, in der Ansicht von hinten gleich (die Welt dreht sich nicht mit).
VIEW = {
    0: dict(c=(8.5, 6.6), r=(4.45, 4.3), ear={(4, 8): 2, (4, 9): 1, (13, 8): 1, (13, 9): 0},
            brow=[(6, 7), (7, 7), (10, 7), (11, 7)]),
    1: dict(c=(8.6, 6.6), r=(4.6, 4.3), ear={(5, 8): 2, (5, 9): 1, (4, 8): 1, (4, 9): 0},
            brow=[(7, 7), (8, 7), (11, 7), (12, 7)]),
    2: dict(c=(9.1, 6.5), r=(4.5, 4.25), ear={(8, 8): 1, (9, 8): 2, (8, 9): 0, (9, 9): 1},
            brow=[(11, 7), (12, 7)]),
    3: dict(c=(8.4, 6.5), r=(4.8, 4.3), ear={(12, 8): 1, (12, 9): 0}, brow=[]),
    4: dict(c=(8.5, 6.5), r=(4.45, 4.35), ear={(4, 8): 2, (4, 9): 1, (13, 8): 1, (13, 9): 0}, brow=[]),
}
MIRROR = {5: 3, 6: 2, 7: 1}

def view(d):
    if d not in MIRROR: return VIEW[d]
    v = VIEW[MIRROR[d]]; m = lambda p: (FW - 1 - p[0], p[1])
    return dict(c=(FW - 1 - v['c'][0], v['c'][1]), r=v['r'], ear={m(p): t for p, t in v['ear'].items()}, brow=[m(p) for p in v['brow']])

def tone(t, x, y):
    """Ton t (0 … 3, kontinuierlich) → Hautfarbe, dazwischen 2×2-Schachbrett"""
    t = max(0.0, min(3.0, t)); lo = int(math.floor(t)); fr = t - lo
    if lo >= 3: return SKIN[3]
    return SKIN[lo + 1] if (fr > 0.62 or (fr > 0.38 and (x + y) % 2 == 0)) else SKIN[lo]

def bald(px, d):
    v = view(d); (cx, cy), (rx, ry) = v['c'], v['r']
    hair = {p for p, c in px.items() if hx(c) in HAIR}
    out = {p: c for p, c in px.items() if p not in hair}
    back = d in (3, 4, 5)
    for (x, y) in hair:
        u, w = (x - cx) / rx, (y - cy) / ry
        if u * u + w * w > 1.0: continue
        nz = math.sqrt(max(0.0, 1 - u * u - w * w))
        lit = 0.55 * u - 0.62 * w + 0.55 * nz                        # Licht von rechts oben vorn
        t = 1.55 + 1.35 * lit - (0.25 if back else 0) - 0.5 * max(0.0, w - 0.45)   # Hinterkopf, Nacken etwas dunkler
        if u * u + w * w > 0.82: t = min(t, 1.2)                      # Rand dunkler (Rundung)
        out[(x, y)] = col(tone(t, x, y))
    for p, t in v['ear'].items():
        if p in hair: out[p] = col(SKIN[t])
    for p in v['brow']:
        if p in hair: out[p] = col(BROW)
    # Umriss: Haarpixel, die (4er-Nachbarschaft) an Haut des Kopfes grenzen; Kopf = alles über dem Hals (y ≤ 11)
    skin = {p for p, c in out.items() if hx(c) in SKIN and p[1] <= 11}
    for (x, y) in hair:
        if (x, y) in out: continue
        if any((x + a, y + b) in skin for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): out[(x, y)] = col(OUTL)
    return out

def build(src):
    im = Image.open(os.path.join(CS, src)).convert('RGBA')
    assert im.size == (FW * N, FH), src
    res = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for d in range(N):
        px = {(x, y): im.getpixel((d * FW + x, y)) for y in range(FH) for x in range(FW) if im.getpixel((d * FW + x, y))[3]}
        for (x, y), c in bald(px, d).items(): res.putpixel((d * FW + x, y), c)
    # Probe: Glatze + Haar = Original
    chk = res.copy()
    for y in range(FH):
        for x in range(FW * N):
            c = im.getpixel((x, y))
            if c[3] and hx(c) in HAIR: chk.putpixel((x, y), c)
    assert chk.tobytes() == im.tobytes(), src + ': Glatze + Haar ergibt nicht das Original'
    return res

if __name__ == '__main__':
    out = {}
    for src in ('rowan.png', 'rowan_jacket.png'):
        out[src] = build(src); out[src].save(os.path.join(CS, src.replace('.png', '_bald.png')), optimize=True)
    print('rowan_bald.png, rowan_jacket_bald.png: 8 Ansichten (Glatze + Haar = Original geprüft)')
    if '--sheet' in sys.argv:
        p = sys.argv[sys.argv.index('--sheet') + 1]; sc = 8
        a = out['rowan.png']; o = Image.open(os.path.join(CS, 'rowan.png')).convert('RGBA')
        sh = Image.new('RGBA', (a.width * sc, (a.height * 2 + 2) * sc), (60, 70, 90, 255))
        sh.alpha_composite(o.resize((a.width * sc, a.height * sc), Image.NEAREST), (0, 0))
        sh.alpha_composite(a.resize((a.width * sc, a.height * sc), Image.NEAREST), (0, (a.height + 2) * sc))
        sh.save(p); print('Blatt:', p)
