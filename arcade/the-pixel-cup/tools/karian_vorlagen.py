# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Karians Vorlagen aus seinen Originalen herstellen (quellen/karian/, kein PixelLab). Nur nötig, wenn sich die Originale ändern; danach figuren.py und skins.py.

  → idle.png     Hero-Idle mit Schlangenschwert (Zeilen 0, 1) und ohne Klinge (Zeilen 2, 3), je 24 Bilder (scripts/hero-animations/hawaii.py)
  → koepfe.png   Köpfe aus grund.png und der Idle: Zeile Mund zu, Mund offen, Augen zu; Spalten s sw w nw n
  grund.png      Grundhaltung s sw w nw n ohne Klinge: s = Idle, w = sein Seitenbild (PixelPartiesSprites, MotiveHawaii L229), sw/nw/n von PixelLab dazu gedreht (Saat 3); der
                 Schrägkopf ist die Frontansicht, einen Pixel gedreht

Aufruf: python3 arcade/the-pixel-cup/tools/karian_vorlagen.py
"""
import os

import numpy as np
from PIL import Image

from beato_vorlagen import lade, streifen

HIER = os.path.dirname(os.path.abspath(__file__))
Q, Z = os.path.join(HIER, 'quellen', 'karian'), 64
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
KOPF = [[(24, 28, 26, 37), (29, 31, 25, 38), (32, 32, 27, 36), (33, 33, 30, 34)], [(24, 31, 25, 38), (32, 32, 26, 36), (33, 33, 29, 33)], [(26, 33, 26, 37), (34, 35, 28, 31)],
        [(24, 31, 25, 38), (32, 32, 29, 37), (33, 33, 30, 34)], [(24, 32, 25, 38), (33, 33, 30, 34)]]


def schneide(a, felder):
    o = np.zeros_like(a)
    for y0, y1, x0, x1 in felder:
        o[y0:y1 + 1, x0:x1] = a[y0:y1 + 1, x0:x1]
    return o


def dreh(k):
    """Frontkopf → Schrägkopf: alles einen Pixel nach links, das linke Ohr verschwindet, links eine Kontur."""
    o = np.roll(k, -1, 1)
    o[28:33, 24:26] = 0
    for y in range(24, 33):
        x = np.nonzero(o[y, :, 3])[0]
        if y >= 28 and len(x):
            o[y, x.min()] = (*rgb('311800'), 255)
    return o


if __name__ == '__main__':
    H = lade('hawaii', ['v', 'karian'])
    mit = [H.f_karian(i) for i in range(48)]
    H.KARIAN_BLADE = [(0, 0)] * 48
    ohne = [H.f_karian(i) for i in range(48)]
    idle = np.concatenate([streifen(mit, 20, 18), streifen(ohne, 20, 18)], 0)
    Image.fromarray(idle).save(os.path.join(Q, 'idle.png'), optimize=True)
    grund = np.array(Image.open(os.path.join(Q, 'grund.png')).convert('RGBA'))
    bild = lambda i: idle[2 * Z + i // 24 * Z:3 * Z + i // 24 * Z, i % 24 * Z:i % 24 * Z + Z]
    G = [grund[:, i * Z:i * Z + Z] for i in range(5)]
    offen = [schneide(a, f) for a, f in zip(G, KOPF)]
    # Mund zu und Augen zu: aus den Bildern der Idle, in denen er so schaut, auf denselben Kopf gerückt
    def hole(i):
        b = bild(i)
        dy = int(np.nonzero(G[0][..., 3].any(1))[0].min() - np.nonzero(b[..., 3].any(1))[0].min())
        return schneide(np.roll(b, dy, 0), KOPF[0])
    zu_mund = hole(H.KARIAN_TALK.index(1))
    lid = min(range(48), key=lambda i: int((hole(i)[28:31] == (*rgb('acd5ff'), 255)).all(-1).sum() * 10 + (hole(i)[28:31] == (*rgb('f6ffff'), 255)).all(-1).sum()))
    augen = zu_mund.copy()
    augen[28:31] = hole(lid)[28:31]
    print('Blinzeln: Bild', lid)
    neutral, zu = [zu_mund, dreh(zu_mund)] + offen[2:], [augen, dreh(augen)] + [k.copy() for k in offen[2:]]
    for y, x in zip(*np.nonzero((offen[2][..., 3] > 0) & ((offen[2][..., :3] == rgb('acd5ff')).all(-1) | (offen[2][..., :3] == rgb('f6ffff')).all(-1)))):
        zu[2][y, x] = (*rgb('000000' if tuple(offen[2][y, x, :3]) == rgb('acd5ff') else 'f6bd7b'), 255)
    Image.fromarray(np.concatenate([np.concatenate(r, 1) for r in (neutral, offen, zu)], 0)).save(os.path.join(Q, 'koepfe.png'), optimize=True)
