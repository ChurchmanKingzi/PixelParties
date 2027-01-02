# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Idas Vorlagen aus ihren Originalen herstellen (quellen/ida/, kein PixelLab). Nur nötig, wenn sich die Originale ändern; danach figuren.py und skins.py.

  altes-sheet.png   Sheet des Spielgestalters aus einem alten Projekt (Reihen hinten, rechts, vorn, links; Zellen 24 × 32): dieselbe Figur in denselben Farben wie ihre Hero-Idle
  → alte-frames.png dieselben vier Reihen und 22 Spalten in Zellen von 64 × 64, Füße am Bodenpunkt; Spalten 3 bis 6: Sie geht in Flammen auf (Flammen in den vier Farben der Hero-Idle)
  → idle.png        ihre Hero-Idle ohne Flammen (scripts/hero-animations/motive.py): Das Feuer malt die Anzeige, es wächst mit dem Schaden (js/lohe.js)
  → koepfe.png      Köpfe: Zeile Mund zu (altes Sheet), Mund offen (Hero-Idle), Augen zu; Spalten s sw w nw n
  grund.png         Grundhaltung s sw w nw n: s = Hero-Idle, w und n = altes Sheet, sw und nw von PixelLab dazu gedreht (Saat 4, Rezept in pixellab.py)

Aufruf: python3 arcade/the-pixel-cup/tools/ida_vorlagen.py
"""
import os

import numpy as np
from PIL import Image

from beato_vorlagen import lade, streifen

HIER = os.path.dirname(os.path.abspath(__file__))
Q, Z = os.path.join(HIER, 'quellen', 'ida'), 64
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
FLAMME = ['ca2c29', 'f47b22', 'f6e70e', 'f7f5b8']
# je Ansicht, was zum Kopf gehört, samt Haar bis auf die Schultern: (Zeile von, bis, Spalte von, bis)
KOPF = [[(21, 32, 22, 42), (33, 33, 30, 34)], [(21, 32, 21, 41), (33, 33, 29, 33)], [(22, 32, 24, 41), (33, 37, 34, 42)], [(21, 33, 24, 42), (34, 36, 30, 35)], [(22, 33, 22, 43), (34, 36, 28, 35)]]
SHEET = np.array(Image.open(os.path.join(Q, 'altes-sheet.png')).convert('RGB'))
SHEET = np.dstack([SHEET, np.where((SHEET == SHEET[0, 0]).all(-1), 0, 255).astype(np.uint8)])


def zelle(r, c):
    """Eine Zelle des alten Sheets, unten bündig auf den Bodenpunkt gestellt; Flammen auf die vier Farben der Hero-Idle."""
    a = SHEET[r * 32:r * 32 + 32, c * 24:c * 24 + 24].copy()
    if c in (4, 5, 6):
        p = a[..., :3].astype(int)
        feuer = (a[..., 3] > 0) & (p[..., 0] > 225) & (p[..., 1] > 30) & (p[..., 1] - p[..., 2] > 25) & ~((p == rgb('f6cd8b')).all(-1) | (p == rgb('f6bd7b')).all(-1) | (p == rgb('ff292d')).all(-1))
        hell = p @ np.array([.1, .75, .15])
        for t, h in zip((0, 70, 150, 215), FLAMME):
            a[feuer & (hell >= t), :3] = rgb(h)
    o, unten = np.zeros((Z, Z, 4), np.uint8), np.nonzero(a[..., 3])[0].max() + 1
    o[46 - unten:46, 20:44] = a[:unten]
    return o


def schneide(a, felder):
    o = np.zeros_like(a)
    for y0, y1, x0, x1 in felder:
        o[y0:y1 + 1, x0:x1] = a[y0:y1 + 1, x0:x1]
    return o


if __name__ == '__main__':
    alt = np.zeros((4 * Z, 22 * Z, 4), np.uint8)
    for r in range(4):
        for c in range(22):
            alt[r * Z:r * Z + Z, c * Z:c * Z + Z] = zelle(r, c)
    M = lade('motive', ['v', 'ida'])
    idle = streifen([M.ida_base(i) for i in range(48)], 10, 16)
    bild = lambda i: idle[i // 24 * Z:i // 24 * Z + Z, i % 24 * Z:i % 24 * Z + Z]
    g = np.array(Image.open(os.path.join(Q, 'grund.png')).convert('RGBA'))
    G = [g[:, i * Z:i * Z + Z] for i in range(5)]
    auf = min(range(48), key=lambda i: int(np.abs(bild(i).astype(int) - G[0].astype(int)).sum()))      # Bild der Idle, das die Grundhaltung ist
    lid = min(range(48), key=lambda i: int(((bild(i)[20:34, 26:38] == (*rgb('acd5ff'), 255)).all(-1) | (bild(i)[20:34, 26:38] == (*rgb('f6ffff'), 255)).all(-1)).sum()))
    hoch = lambda a: int(np.nonzero(a[..., 3].any(1))[0].min())
    vorn = [zelle(2, 1), bild(auf), np.roll(bild(lid), hoch(G[0]) - hoch(bild(lid)), 0)]
    reihen = []
    for z, v in enumerate(vorn):
        v = np.roll(v, hoch(G[0]) - hoch(v), 0)
        k = [schneide(v, KOPF[0]), schneide(np.roll(v, -1, 1), KOPF[1])] + [schneide(a, f) for a, f in zip(G[2:], KOPF[2:])]      # schräg: die Frontansicht, einen Pixel gedreht
        if z == 2:                                     # von der Seite: Lid statt Auge
            for y, x, h in ((30, 30, 'd5a462'), (31, 29, 'd5a462'), (31, 30, '000000'), (30, 29, 'f6cd8b'), (30, 31, 'f6cd8b'), (31, 28, 'f6cd8b'), (31, 31, '000000')):
                if k[2][y, x, 3]:
                    k[2][y, x] = (*rgb(h), 255)
        reihen.append(np.concatenate(k, 1))
    for name, a in (('alte-frames', alt), ('idle', idle), ('koepfe', np.concatenate(reihen, 0))):
        Image.fromarray(a).save(os.path.join(Q, name + '.png'), optimize=True)
