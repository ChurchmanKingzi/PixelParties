# -*- coding: utf-8 -*-
"""ARENA (Arbeitstitel): Effekt-Blätter backen (sprites/fx-<name>.png + .json, eine Reihe, `anker` = Mittelpunkt am Boden bzw. Körpermitte).

    python3 arcade/arena/tools/effekte.py

Rohstoff: quellen/effekte/*.png von PixelLab (Texte in pixellab.py); der goldene Wirbel beginnt mit Bartas' Originalwirbel aus seinem Kartenmotiv
(PixelPartiesSprites, Motive L1478). Hier: harte Kanten, Farben auf data/palette.json, leere Bilder am Ende weg.
"""
import json
import os

import numpy as np
from PIL import Image

from figuren import HIER, ROOT, ZIEL, lab

Q = os.path.join(HIER, 'quellen', 'effekte')
PAL = np.array([[int(f['hex'][i:i + 2], 16) for i in (1, 3, 5)] for f in json.load(open(os.path.join(ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']])
# name: (Zelle, Bilder, ms je Bild, Schleife, Anker)
FX = {
    'stern': ((48, 48), 8, 45, True, (24, 24)),
    'sternknall': ((64, 64), 7, 45, False, (32, 32)),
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
        bilder.append(rauch(o) if name == 'explosion-gross' and i > 5 else o)
    while not schleife and (bilder[-1][..., 3] > 0).sum() < 6:
        bilder.pop()
    Image.fromarray(np.concatenate(bilder, 1)).save(os.path.join(ZIEL, f'fx-{name}.png'), optimize=True)
    with open(os.path.join(ZIEL, f'fx-{name}.json'), 'w', encoding='utf-8') as f:
        json.dump({'sheet': f'fx-{name}.png', 'frameWidth': w, 'frameHeight': h, 'frames': len(bilder), 'frameMs': ms, 'loop': schleife, 'layout': 'horizontal', 'reihen': [name], 'anker': anker}, f,
                  ensure_ascii=False, separators=(',', ':'))
    return bilder


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for name in FX:
        backe(name)
