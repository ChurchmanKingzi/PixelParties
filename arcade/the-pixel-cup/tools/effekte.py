# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Effekt-Blätter backen (sprites/fx-<name>.png + .json, eine Reihe, `anker` = Mittelpunkt am Boden bzw. Körpermitte).

    python3 arcade/the-pixel-cup/tools/effekte.py

Rohstoff: quellen/effekte/*.png von PixelLab (Texte in pixellab.py); der goldene Wirbel beginnt mit Bartas' Originalwirbel aus seinem Kartenmotiv
(PixelPartiesSprites, Motive L1478). Hier: harte Kanten, Farben auf data/palette.json, leere Bilder am Ende weg.
"""
import glob
import json
import math
import os
import runpy
import sys

import numpy as np
from PIL import Image

from figuren import HIER, ROOT, ZIEL, lab

Q = os.path.join(HIER, 'quellen', 'effekte')
PAL = np.array([[int(f['hex'][i:i + 2], 16) for i in (1, 3, 5)] for f in json.load(open(os.path.join(ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']])
# name: (Zelle, Bilder, ms je Bild, Schleife, Anker)
FX = {
    'beben': ((144, 96), 10, 75, False, (72, 48)),
    'kreuz': ((32, 24), 8, 90, True, (16, 12)),
    'faustknall': ((44, 41), 5, 50, False, (22, 20)),
    'aura': ((64, 80), 8, 70, True, (32, 72)),
    'explosion': ((80, 80), 13, 50, False, (40, 52)),
    'explosion-gross': ((176, 144), 17, 60, False, (88, 88)),
    'wirbel': ((96, 96), 13, 45, False, (48, 48)),
}


RAUCH = [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in ('141414', '2b2b35', '454552', '676772', '8b8b94')]
RAUCH = [tuple(int(v) for v in PAL[((lab(np.array([c])) - lab(PAL)) ** 2).sum(-1).argmin()]) for c in RAUCH]
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])


def rauch(a):
    """Einfarbig dunkle Flächen der großen Explosion werden zu schattiertem Rauch: Licht von oben links, dunkle Kante unten rechts, dazwischen gerastert."""
    m = (a[..., 3] > 0) & (a[..., :3].max(-1) < 62)
    h, w = m.shape
    drin = lambda y, x: 0 <= y < h and 0 <= x < w and m[y, x]
    o = a.copy()
    for y, x in zip(*np.nonzero(m)):
        lo = next((i for i in range(1, 12) if not drin(y - i, x - i)), 12)      # Abstand zum beschienenen bzw. abgewandten Rand
        ru = next((i for i in range(1, 12) if not drin(y + i, x + i)), 12)
        if lo == 1 or ru == 1:
            o[y, x] = (*RAUCH[0], 255)
            continue
        v = 1 + 2.9 * ru / (lo + ru) * min(1, (lo + ru) / 9)
        i = int(v)
        o[y, x] = (*RAUCH[min(4, i + (1 if v - i > (BAYER[y & 3, x & 3] + .5) / 16 else 0))], 255)
    return o


# Glut von kalt nach heiß, alles Palettenfarben. Mehr Töne hat keine Explosion (PixelLab lieferte über 50, dazu große einfarbige Flächen in Grellrot; Spielgestalter 2.1.2027: sah aus wie nicht aus Pixel Parties).
GLUT = [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in ('3a0000', '780000', 'be0e0e', 'cc2b00', 'ee6428', 'ff8b1a', 'f9ac20', 'fad54a', 'ffe469', 'fff196', 'ffffff')]
assert all((PAL == c).all(1).any() for c in GLUT)
STUFE = [0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4]      # was zusammen eine Fläche bildet: Umriss, Rot, Orange, Gelb, Weiß


# Der goldene Wirbel des Big Bang: gleiche Helligkeiten, aber warmes Gold statt Zitrone und Schlamm, damit er zum Feuer passt
GOLD = {'f8f8bd': 'fff196', 'feff66': 'ffe469', 'd1a148': 'f9ac20', '886c44': 'cf5f00', '72541d': 'be680e', '6b4a2a': 'aa5300', '393123': '7d3911'}


def gold(a):
    o = a.copy()
    for von, nach in GOLD.items():
        v, n = ([int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in (von, nach))
        assert (PAL == n).all(1).any()
        o[(a[..., :3] == v).all(-1) & (a[..., 3] > 0), :3] = n
    return o


def glut(a):
    """Feuer auf die Glutrampe rasten und jeder Fläche Körper geben: Licht von oben links, Schatten unten rechts, dazwischen gerastert. Graues und Schwarzes bleibt (das macht `rauch`)."""
    da = a[..., 3] > 0
    c = a[..., :3].astype(int)
    warm = da & (c.max(-1) - c.min(-1) > 40) | da & (c.min(-1) > 200)
    if not warm.any():
        return a
    h, w = da.shape
    i = np.full((h, w), -1)
    i[warm] = ((lab(c[warm])[:, None] - lab(np.array(GLUT))) ** 2).sum(-1).argmin(-1)
    gr = np.where(i >= 0, np.array(STUFE)[i], -1)
    o = a.copy()
    for y, x in zip(*np.nonzero(warm)):
        g = gr[y, x]
        drin = lambda v, u: 0 <= v < h and 0 <= u < w and gr[v, u] == g
        lo = next((n for n in range(1, 14) if not drin(y - n, x - n)), 14)
        ru = next((n for n in range(1, 14) if not drin(y + n, x + n)), 14)
        voll = min(1, max(0, lo + ru - 4) / 9)                     # dünne Linien und Funken bleiben, wie sie sind
        v = i[y, x] + voll * ((ru - lo) / (lo + ru) * 1.9 - (.7 if g == 4 else .1))
        k = int(math.floor(v))
        k += 1 if v - k > (BAYER[y & 3, x & 3] + .5) / 16 else 0
        o[y, x] = (*GLUT[max(0, min(len(GLUT) - 1, k))], 255)
    return o


def backe(name):
    (w, h), n, ms, schleife, anker = FX[name]
    im = np.array(Image.open(os.path.join(Q, name + '.png')).convert('RGBA'))
    spalten, bilder = im.shape[1] // w, []
    for i in range(n):
        a = im[i // spalten * h:(i // spalten + 1) * h, i % spalten * w:(i % spalten + 1) * w]
        o = np.zeros((h, w, 4), np.uint8)
        da = a[..., 3] >= 128
        if da.any():
            u, k = np.unique(a[da][:, :3], axis=0, return_inverse=True)
            o[da, :3] = PAL[((lab(u)[:, None] - lab(PAL)) ** 2).sum(-1).argmin(-1)][k.reshape(-1)]
            o[da, 3] = 255
        bilder.append(glut(rauch(o) if i > 5 else o) if name.startswith('explosion') else gold(o) if name == 'wirbel' else o)
    while not schleife and (bilder[-1][..., 3] > 0).sum() < 6:
        bilder.pop()
    Image.fromarray(np.concatenate(bilder, 1)).save(os.path.join(ZIEL, f'fx-{name}.png'), optimize=True)
    with open(os.path.join(ZIEL, f'fx-{name}.json'), 'w', encoding='utf-8') as f:
        json.dump({'sheet': f'fx-{name}.png', 'frameWidth': w, 'frameHeight': h, 'frames': len(bilder), 'frameMs': ms, 'loop': schleife, 'layout': 'horizontal', 'reihen': [name], 'anker': anker}, f,
                  ensure_ascii=False, separators=(',', ':'))
    return bilder


def kleiner(alt='explosion', neu='explosion-klein', k=.72, ms=45):
    """Ein fertiges Blatt auf den Anteil k verkleinert und neu in die Palette gerastet, damit man sieht, wie weit es trifft: die Explosion von Bartas' Passive (EXPLOSIVE_TOUCH in
    js/helden.js) und Monias Beben (Rocket Slam, 46 Pixel in js/kampf.js)."""
    m = json.load(open(os.path.join(ZIEL, f'fx-{alt}.json'), encoding='utf-8'))
    b = np.array(Image.open(os.path.join(ZIEL, f'fx-{alt}.png')))
    toene = np.unique(b[b[..., 3] > 0][:, :3], axis=0)      # nur die Farben des großen Blatts, keine Mischfarben dazu
    a, w, h = np.array(Image.open(os.path.join(ZIEL, f'fx-{alt}.png'))).astype(float), m['frameWidth'], m['frameHeight']
    W, H, bilder = round(w * k / 2) * 2, round(h * k / 2) * 2, []
    for i in range(m['frames']):
        f = a[:, i * w:(i + 1) * w].copy()
        f[..., :3] *= f[..., 3:] / 255                 # mit dem Alpha gewichten, sonst werden die Ränder dunkel
        g = np.stack([np.array(Image.fromarray(f[..., c].astype(np.float32), 'F').resize((W, H), Image.BOX)) for c in range(4)], -1)
        da = g[..., 3] >= 120
        o = np.zeros((H, W, 4), np.uint8)
        if da.any():
            o[da, :3] = toene[((lab(g[da][:, :3] / (g[da][:, 3:] / 255))[:, None] - lab(toene)) ** 2).sum(-1).argmin(-1)]
            o[da, 3] = 255
        bilder.append(o)
    Image.fromarray(np.concatenate(bilder, 1)).save(os.path.join(ZIEL, f'fx-{neu}.png'), optimize=True)
    m.update(sheet=f'fx-{neu}.png', frameWidth=W, frameHeight=H, frameMs=ms, reihen=[neu], anker=[round(v * k) for v in m['anker']])
    json.dump(m, open(os.path.join(ZIEL, f'fx-{neu}.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


def nah(h):
    return tuple(int(v) for v in PAL[((lab(np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)]])) - lab(PAL)) ** 2).sum(-1).argmin()])


def schreibe(name, bilder, ms, schleife):
    h, w = bilder[0].shape[:2]
    Image.fromarray(np.concatenate(bilder, 1)).save(os.path.join(ZIEL, f'fx-{name}.png'), optimize=True)
    with open(os.path.join(ZIEL, f'fx-{name}.json'), 'w', encoding='utf-8') as f:
        json.dump({'sheet': f'fx-{name}.png', 'frameWidth': w, 'frameHeight': h, 'frames': len(bilder), 'frameMs': ms, 'loop': schleife, 'layout': 'horizontal', 'reihen': [name], 'anker': [w // 2, h // 2]}, f,
                  ensure_ascii=False, separators=(',', ':'))


def stern_malen(o, cx, cy, r, dreh):
    """Fünfzackiger Stern aus Facetten, Licht von oben links (Vorbild: der große Stern aus PixelLab), dazu ein dunkler Rand."""
    T = [nah(h) for h in ('1f4f9e', '3b8fd6', '7fd4ff', 'c8f0ff', 'ffffff')]
    h, w = o.shape[:2]
    drin = np.zeros((h, w), bool)
    for y in range(h):
        for x in range(w):
            dx, dy = x - cx, y - cy
            d, a = math.hypot(dx, dy), (math.atan2(dy, dx) - dreh) % (2 * math.pi / 5)
            a -= math.pi / 5                          # 0 = Kerbe, ±36° = Zacke
            innen = r * .46
            grenze = innen * r * math.sin(math.pi / 5) / (r * math.sin(abs(a)) * 1 + innen * math.sin(math.pi / 5 - abs(a)) + 1e-9) if d else r
            if d <= grenze + .15:
                drin[y, x] = True
                n = math.atan2(dy, dx) + (.9 if a > 0 else -.9)      # Blickrichtung der Facette
                v = 2.2 + 1.9 * math.cos(n - math.radians(225)) + (1.2 if d < r * .22 else 0)
                v = max(0, min(3.99, v))
                i = int(v)
                o[y, x] = (*T[i + (1 if v - i > (BAYER[y & 3, x & 3] + .5) / 16 else 0)], 255)
    for y in range(h):
        for x in range(w):
            if not drin[y, x] and any(0 <= y + j < h and 0 <= x + i < w and drin[y + j, x + i] for i, j in ((0, 1), (1, 0), (0, -1), (-1, 0))):
                o[y, x] = (*nah('12264f'), 255)


def sterne():
    """Monias Luftstern in der Größe einer Faust (13 Pixel) mit zwei Windbögen, und sein Zerplatzen."""
    weiss, hell, blau = nah('ffffff'), nah('c8f0ff'), nah('7fd4ff')
    B = []
    for k in range(8):
        o = np.zeros((21, 21, 4), np.uint8)
        for s in (0, math.pi):
            for q in range(14):
                a = -k * math.pi / 4 + s + q * .075
                o[int(round(10 + 9 * math.sin(a))), int(round(10 + 9 * math.cos(a)))] = (*(weiss if q > 9 else hell if q > 4 else blau), 255)
        stern_malen(o, 10, 10, 6.6, k * math.pi / 20 * 2 - math.pi / 2)
        B.append(o)
    schreibe('stern', B, 45, True)
    B = []
    for k in range(6):
        o = np.zeros((33, 33, 4), np.uint8)
        r = (3, 6, 9, 11.5, 13.5, 15)[k]
        for y in range(33):
            for x in range(33):
                d = math.hypot(x - 16, y - 16)
                if (k < 2 and d < r) or (k == 2 and (abs(x - 16) < 1 or abs(y - 16) < 1) and d < 5):
                    o[y, x] = (*weiss, 255)
                elif abs(d - r) < (1.3, 1.3, 1, .8, .6, .5)[k] and BAYER[y & 3, x & 3] < (16, 16, 16, 13, 9, 5)[k]:
                    o[y, x] = (*(hell if d < r else blau), 255)
        for s in range(5):                            # Splitter
            a = s * 2 * math.pi / 5 - math.pi / 2
            x, y = int(round(16 + (r - 2) * math.cos(a))), int(round(16 + (r - 2) * math.sin(a)))
            if 0 < k < 5:
                for i, j, c in ((0, 0, weiss), (1, 0, hell), (0, 1, blau)):
                    if 0 <= y + j < 33 and 0 <= x + i < 33 and (k < 4 or i == j):
                        o[y + j, x + i] = (*c, 255)
        B.append(o)
    schreibe('sternknall', B, 45, False)


if __name__ == '__main__':
    sterne()
    os.makedirs(ZIEL, exist_ok=True)
    for name in FX:
        backe(name)
    kleiner()
    kleiner('beben', 'beben', .76, 75)
    for p in sorted(glob.glob(os.path.join(HIER, 'kaempfer', '*.py'))):      # Neue Kämpfer backen ihre eigenen Effekte selbst: effekte(E) in tools/kaempfer/<id>.py
        m = runpy.run_path(p)
        if 'effekte' in m:
            m['effekte'](sys.modules[__name__])
