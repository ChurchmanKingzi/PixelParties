#!/usr/bin/env python3
"""Rowan ohne Umhängetasche: Grundfigur für Taschen (Spielgestalter 7.12.2026).

Aufruf (aus dem Repo-Wurzelverzeichnis):  python3 academy/tools/rowan_nobag.py [--sheet <png>]
Vorher: academy/tools/rowan_bald.py (Glatze); danach academy/tools/rowan_walk.py (Lauf-Frames) und academy/tools/clothes.py (Layer).

Liest  public/academy/assets/charsets/rowan.png, rowan_jacket.png, rowan_bald.png   (8 Ansichten à 18×31, mit Tasche)
Schreibt public/academy/assets/charsets/rowan_nobag.png, rowan_jacket_nobag.png, rowan_bald_nobag.png

Rowans braune Ledertasche (Riemen über die rechte Schulter, Tasche an der rechten Hüfte; Farben STRAP) ist im Original fest
gezeichnet. Hier wird jedes ihrer Pixel ersetzt durch das, was darunter läge: T-Shirt bzw. Jacke (Falten und Nähte wie
daneben), die Hand, die hinter der Tasche hängt, die Hose oder nichts. Die Ersetzungen sind von Hand gesetzt (FIX: je
Ansicht Zeile, erste Spalte, Zeichen), getrennt für T-Shirt und Jacke, wo der Riemen über dem Oberkörper liegt; von Westen
(Ansicht 6) ist die Tasche hinter dem Körper verborgen. Die Tasche selbst ist der Layer bag_default (academy/tools/clothes.py,
genau ihre Originalpixel): ohne Tasche + bag_default ergibt pixelgenau das Original (geprüft).
Ansichten: 0 S, 1 SE, 2 E, 3 NE, 4 N, 5 NW, 6 W, 7 SW.
"""
import os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CS = os.path.join(ROOT, 'public', 'academy', 'assets', 'charsets')
FW, FH, N = 18, 31, 8
hx = lambda c: '#%02x%02x%02x' % c[:3]
col = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
STRAP = {'#553220', '#80502c', '#ad7a44', '#f2c23e'}
# Zeichen → Farbe (alles Rowans eigene Farben): . leer; T-Shirt t (Umriss) u T W; Jacke J (Umriss) M L K; Haut 1–4; Hose p (Umriss) P Q
CH = {'t': '#6c6c6c', 'u': '#999999', 'T': '#b8b8b8', 'W': '#e6e6e6', 'J': '#240105', 'M': '#4f080c', 'L': '#610003', 'K': '#7d0715',
      '1': '#a85c50', '2': '#dc9c78', '3': '#f2c49c', '4': '#ffe2c4', 'p': '#121226', 'P': '#25243e', 'Q': '#3a3d5c'}
# je Ansicht: tee / jacket (Oberkörper, Zeilen 12–20) und both (Hüfte und Beine, für beide gleich): (Zeile, Spalte, Zeichen)
FIX = {
    0: dict(tee=[(12, 4, 'tt'), (13, 5, 'W'), (14, 5, 'T'), (15, 5, 'u'), (16, 5, 'u'), (17, 5, 't'), (18, 5, 'u'), (19, 3, '1uu'), (20, 3, '1tt')],
            jacket=[(12, 4, 'JJ'), (13, 5, 'L'), (14, 5, 'M'), (15, 5, 'J'), (16, 5, 'J'), (17, 5, 'J'), (18, 5, 'M'), (19, 3, '1JL'), (20, 3, '1JJ')],
            both=[(21, 2, '21pP'), (22, 0, '.11.pP'), (23, 0, '....pP'), (24, 0, '....pP'), (25, 1, '...p')]),
    1: dict(tee=[(12, 5, '.t'), (13, 7, 'W'), (14, 7, 'T'), (15, 7, 'u'), (16, 7, 'u'), (17, 7, 't'), (18, 7, 'u'), (19, 5, '1uu'), (20, 5, '1tt')],
            jacket=[(12, 5, '.J'), (13, 7, 'L'), (14, 7, 'M'), (15, 7, 'J'), (16, 7, 'J'), (17, 7, 'J'), (18, 7, 'M'), (19, 5, '1JL'), (20, 5, '1JJ')],
            both=[(21, 4, '21PP'), (22, 2, '.11pPQ'), (23, 2, '...pPQ'), (24, 2, '...pPQ'), (25, 3, '..pP')]),
    2: dict(tee=[(13, 8, 'WW'), (14, 10, 'T'), (15, 10, 'T'), (16, 10, 'T'), (17, 10, 'u'), (18, 10, 'u'), (19, 8, '1uu'), (20, 8, '1tt')],
            jacket=[(13, 8, 'KL'), (14, 10, 'L'), (15, 10, 'K'), (16, 10, 'L'), (17, 10, 'L'), (18, 10, 'M'), (19, 8, '1JM'), (20, 8, '1JJ')],
            both=[(21, 7, '21PQ'), (22, 5, '.11QPp'), (23, 5, '.pPQPp'), (24, 5, '.pPQPp'), (25, 6, 'pPQP')]),
    3: dict(tee=[(12, 11, 't.'), (13, 10, 'T'), (14, 10, 'W'), (15, 10, 'T'), (16, 10, 'u'), (17, 10, 'u'), (18, 10, 'T'), (19, 10, 'uu1'), (20, 10, 'tt1')],
            jacket=[(12, 11, 'JJ'), (13, 10, 'J'), (14, 10, 'M'), (15, 10, 'M'), (16, 10, 'L'), (17, 10, 'M'), (18, 10, 'L'), (19, 10, 'MJ1'), (20, 10, 'JJ1')],
            both=[(21, 10, 'QP12'), (22, 10, 'PQp11.'), (23, 10, 'PQp...'), (24, 10, 'PQp...'), (25, 11, 'Pp..')]),
    4: dict(tee=[(12, 12, 'tt'), (13, 12, 'T'), (14, 12, 'u'), (15, 12, 'u'), (16, 12, 'u'), (17, 12, 't'), (18, 12, 'u'), (19, 12, 'uu1'), (20, 12, 'tt1')],
            jacket=[(12, 12, 'JJ'), (13, 12, 'L'), (14, 12, 'M'), (15, 12, 'M'), (16, 12, 'M'), (17, 12, 'J'), (18, 12, 'M'), (19, 12, 'JJ1'), (20, 12, 'JJ1')],
            both=[(21, 12, 'Pp12'), (22, 12, 'Pp.11.'), (23, 12, 'Pp....'), (24, 12, 'Pp....'), (25, 13, 'p...')]),
    5: dict(tee=[(12, 12, 't.'), (13, 12, 'T'), (14, 12, 'T'), (15, 12, 'u'), (16, 12, 't'), (17, 12, 'u'), (18, 12, 'u'), (19, 12, 'u')],
            jacket=[(12, 12, 'J.'), (13, 12, 'K'), (14, 12, 'L'), (15, 12, 'L'), (16, 12, 'M'), (17, 12, 'M'), (18, 12, 'M'), (19, 12, 'J')],
            both=[(21, 13, '1'), (22, 13, '11.'), (23, 13, '...'), (24, 13, '...'), (25, 13, '..')]),
    6: dict(tee=[], jacket=[], both=[]),
    7: dict(tee=[(12, 4, '.t'), (13, 5, 'W'), (14, 5, 'T'), (15, 5, 'u'), (16, 5, 't'), (17, 5, 't'), (18, 5, 'u'), (19, 5, 'u')],
            jacket=[(12, 4, '.J'), (13, 5, 'K'), (14, 5, 'L'), (15, 5, 'L'), (16, 5, 'M'), (17, 5, 'M'), (18, 5, 'M'), (19, 5, 'J')],
            both=[(21, 4, '1'), (22, 2, '.11'), (23, 2, '...'), (24, 2, '...'), (25, 3, '..')]),
}

def build(src, jacket):
    im = Image.open(os.path.join(CS, src)).convert('RGBA')
    assert im.size == (FW * N, FH), src
    out = im.copy()
    for d in range(N):
        fx = FIX[d]
        for y, x0, s in fx['jacket' if jacket else 'tee'] + fx['both']:
            for i, ch in enumerate(s):
                x = x0 + i; c = im.getpixel((d * FW + x, y))
                assert c[3] and hx(c) in STRAP, '%s Ansicht %d (%d,%d): dort ist keine Tasche' % (src, d, x, y)
                out.putpixel((d * FW + x, y), (0, 0, 0, 0) if ch == '.' else col(CH[ch]))
    left = [(x, y) for y in range(FH) for x in range(FW * N) if out.getpixel((x, y))[3] and hx(out.getpixel((x, y))) in STRAP]
    assert not left, '%s: Taschenpixel ohne Ersatz: %s' % (src, left[:8])
    chk = out.copy()                          # Probe: ohne Tasche + Tasche = Original
    for y in range(FH):
        for x in range(FW * N):
            c = im.getpixel((x, y))
            if c[3] and hx(c) in STRAP: chk.putpixel((x, y), c)
    assert chk.tobytes() == im.tobytes(), src + ': ohne Tasche + Tasche ergibt nicht das Original'
    return out

if __name__ == '__main__':
    res = {}
    for src, jk in (('rowan.png', False), ('rowan_jacket.png', True), ('rowan_bald.png', False)):
        res[src] = build(src, jk); res[src].save(os.path.join(CS, src.replace('.png', '_nobag.png')), optimize=True)
    print('rowan_nobag.png, rowan_jacket_nobag.png, rowan_bald_nobag.png: 8 Ansichten (ohne Tasche + Tasche = Original geprüft)')
    if '--sheet' in sys.argv:
        p = sys.argv[sys.argv.index('--sheet') + 1]; sc = 8
        rows = [Image.open(os.path.join(CS, 'rowan.png')).convert('RGBA'), res['rowan.png'],
                Image.open(os.path.join(CS, 'rowan_jacket.png')).convert('RGBA'), res['rowan_jacket.png']]
        sh = Image.new('RGBA', (FW * N * sc, (FH + 2) * len(rows) * sc), (60, 70, 90, 255))
        for i, a in enumerate(rows): sh.alpha_composite(a.resize((a.width * sc, a.height * sc), Image.NEAREST), (0, i * (FH + 2) * sc))
        sh.save(p); print('Blatt:', p)
