# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Setts Vorlagen aus seinen Originalen herstellen (quellen/sett/, kein PixelLab). Nur nötig, wenn sich die Originale ändern; danach figuren.py und skins.py. Seine Skelette: skelette.py.

  altes-sheet.png   Sheet des Spielgestalters aus einem alten Projekt (Reihen hinten, rechts, vorn, links; Zellen 24 × 32, drei Bilder): dieselbe Figur in denselben Farben wie die Hero-Idle
  → idle.png        seine Hero-Idle (40 Bilder), Füße am Bodenpunkt
  → geht.png        die drei Bilder des alten Sheets, Reihen hinten und links: Daraus federt er in der Idle von der Seite und von hinten
  → koepfe.png      Kapuze samt Gesicht: Zeile neutral, offen (gleich), Augen zu (das rote Glimmen erlischt); Spalten s sw w nw n
  grund.png         Grundhaltung s sw w nw n: s, w und n = altes Sheet, sw und nw von PixelLab dazu gedreht (Saat 5, Rezept in pixellab.py)

Aufruf: python3 arcade/the-pixel-cup/tools/sett_vorlagen.py
"""
import os

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
Q, Z = os.path.join(HIER, 'quellen', 'sett'), 64
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
# je Ansicht, was zum Kopf gehört: (Zeile von, bis, Spalte von, bis)
KOPF = [[(18, 27, 27, 38), (28, 30, 27, 38), (31, 35, 28, 36)], [(18, 27, 24, 37), (28, 30, 26, 36), (31, 35, 27, 33)], [(18, 29, 22, 36), (30, 35, 25, 30)], [(18, 30, 26, 37)], [(18, 30, 27, 38)]]
AUGE = [(31, 30), (31, 28), (31, 26)]                  # das rote Glimmen unter der Kapuze


def frei(name):
    """Sheet mit grünem Grund (Farbe des ersten Pixels) → RGBA."""
    a = np.array(Image.open(os.path.join(Q, name + '.png')).convert('RGB'))
    return np.dstack([a, np.where((a == a[0, 0]).all(-1), 0, 255).astype(np.uint8)])


def zelle(a, zeile, hoch, x0, x1, mitte, z=Z, fuss=(32, 46)):
    """Ausschnitt eines Sheets auf eine Zelle z × z stellen: Spalte `mitte` auf die Mitte, unterste Zeile auf den Bodenpunkt."""
    c = a[zeile * hoch:zeile * hoch + hoch, x0:x1]
    u, o, l = np.nonzero(c[..., 3])[0].max() + 1, np.zeros((z, z, 4), np.uint8), fuss[0] - (mitte - x0)
    o[fuss[1] - u:fuss[1], l:l + x1 - x0] = c[:u]
    return o


def schneide(a, felder):
    o = np.zeros_like(a)
    for y0, y1, x0, x1 in felder:
        o[y0:y1 + 1, x0:x1] = a[y0:y1 + 1, x0:x1]
    return o


if __name__ == '__main__':
    alt = frei('altes-sheet')
    hero = np.array(Image.open(os.path.join(HIER, '..', '..', '..', 'data', 'hero-animations', 'sett-the-adept-of-necromancy.png')).convert('RGBA'))
    unten = np.nonzero(hero[..., 3])[0].max() + 1
    idle = np.zeros((2 * Z, 20 * Z, 4), np.uint8)
    for k in range(40):
        idle[k // 20 * Z + 46 - unten:k // 20 * Z + 46, k % 20 * Z + 19:k % 20 * Z + 46] = hero[:unten, k * 27:k * 27 + 27]
    geht = np.concatenate([np.concatenate([zelle(alt, r, 32, c * 24, c * 24 + 24, c * 24 + 12) for c in range(3)], 1) for r in (0, 3)], 0)
    g = np.array(Image.open(os.path.join(Q, 'grund.png')).convert('RGBA'))
    zu = [schneide(g[:, i * Z:i * Z + Z], f) for i, f in enumerate(KOPF)]
    offen = [k.copy() for k in zu]
    for k, (y, x) in zip(offen, AUGE):
        k[y, x] = (*rgb('ff0000'), 255)
    for n, a in (('idle', idle), ('geht', geht), ('koepfe', np.concatenate([np.concatenate(r, 1) for r in (offen, offen, zu)], 0))):
        Image.fromarray(a).save(os.path.join(Q, n + '.png'), optimize=True)
