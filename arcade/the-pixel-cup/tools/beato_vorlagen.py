# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Beatos Vorlagen aus ihren Originalen herstellen (quellen/beato/, kein PixelLab). Nur nötig, wenn sich die Originale ändern; danach figuren.py und skins.py.

  altes-sheet.png   Sheet des Spielgestalters aus einem alten Projekt (Golden Witch; Reihen hinten, rechts, vorn, links; Raster 36 Pixel)
  → alte-frames.png Zeile 0 Seite nach links, Zeile 1 von vorn, je 20 Bilder: Flügel abgenommen, Hut in den Farben der Butterfly Witch (Zuordnung HUT, an beiden Frontbildern abgelesen)
  → idle.png        ihre Hero-Idle, gerendert mit scripts/hero-animations/beato.py ohne die Falter (die sind im Spiel echt)
  → koepfe.png      Köpfe aus grund.png und der Idle: Zeile neutral, leer, Augen zu; Spalten s sw w nw n
  → ../skins/beato-the-golden-witch-idle.png   Hero-Idle des Skins ohne Falter (scripts/hero-animations/motive.py)
  grund.png         Grundhaltung s sw w nw n: s = Idle Bild 0, w = altes Sheet, sw/nw/n von PixelLab dazu gedreht (Saat 4, Rezept in pixellab.py)

Aufruf: python3 arcade/the-pixel-cup/tools/beato_vorlagen.py
"""
import importlib.util
import os
import sys

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
Q, HA = os.path.join(HIER, 'quellen', 'beato'), os.path.abspath(os.path.join(HIER, '..', '..', '..', 'scripts', 'hero-animations'))
Z = 64
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
REIHE = {'n': (5, 32), 'e': (38, 64), 's': (68, 96), 'w': (102, 128)}
FLUEGEL = ['91501a', 'ffca59', 'ffb656', 'ffff87', 'ffe874', 'ffd56a', 'e5b03e']
HUT = {'a1623f': '782a31', 'cd9c56': 'ab3c46', '8c520c': '44181c', '5a2001': '782a31', 'af2441': '28181a', 'c73b56': '3d2c2e', '940825': '1a080a', '804147': 'ab3c46'}
VON_OBEN = {'940825': '782a31', 'af2441': 'ab3c46', 'c73b56': 'b05961', 'cf586f': '3d2c2e', 'ba445d': '28181a', 'a32c45': '1a080a'}      # Hut vor der Brust: schwarze Kuppe, rote Krempe
# je Ansicht, was zum Kopf gehört: (Zeile von, bis, Spalte von, bis)
KOPF = [[(21, 28, 23, 39), (29, 31, 25, 37), (32, 33, 26, 36)], [(20, 30, 24, 40), (31, 33, 27, 37)], [(20, 30, 24, 41), (31, 33, 27, 37)], [(20, 31, 24, 40), (32, 33, 27, 36)], [(20, 31, 24, 40), (32, 34, 27, 37)]]
SHEET = np.array(Image.open(os.path.join(Q, 'altes-sheet.png')).convert('RGBA'))
SHEET[(SHEET[..., :3] == SHEET[0, 0, :3]).all(-1)] = 0


def ist(a, h):
    return (a[..., :3] == rgb(h)).all(-1) & (a[..., 3] > 0)


def bild(reihe, k):
    y0, y1 = REIHE[reihe]
    o, t = np.zeros((28, 36, 4), np.uint8), SHEET[y0:y1, k * 36:k * 36 + 36]
    o[28 - t.shape[0]:, :t.shape[1]] = t
    return o


def umfaerben(a):
    o, y = a.copy(), np.mgrid[:28, :36][0]
    for h in FLUEGEL:
        o[ist(a, h)] = 0
    hut = np.zeros(a.shape[:2], bool)
    for alt, neu in HUT.items():
        o[ist(a, alt), :3] = rgb(neu)
        if alt != '804147':
            hut |= ist(a, alt)
    p = np.pad(hut, 1).astype(int)
    nah = sum(p[1 + dy:29 + dy, 1 + dx:37 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx)
    o[ist(a, 'f8bc77') & (nah >= 4) & (y < 10), :3] = rgb('b05961')
    o[ist(a, '000200') & (nah >= 1) & (y < 12), :3] = rgb('1a0607')
    return o


def alte_frames():
    o = np.zeros((2 * Z, 20 * Z, 4), np.uint8)
    for r, (reihe, mitte) in enumerate((('w', 19), ('s', 18))):
        for k in range(20):
            roh = bild(reihe, k)
            a = umfaerben(roh)
            if reihe == 's' and 10 <= k <= 13:
                for alt, neu in VON_OBEN.items():
                    a[ist(roh, alt) & (np.mgrid[:28, :36][0] >= 12), :3] = rgb(neu)
            if a[..., 3].any():
                unten = np.nonzero(a[..., 3])[0].max()
                for y, x in zip(*np.nonzero(a[..., 3])):
                    o[r * Z + y + 45 - unten, k * Z + x + 32 - mitte] = a[y, x]
    return o


def lade(name, argv=()):
    """Ein Skript aus scripts/hero-animations laden, ohne es zu verändern."""
    alt, ordner = sys.argv, os.getcwd()
    sys.argv = [name, *argv]
    os.chdir(HA)
    sys.path.insert(0, HA)
    try:
        s = importlib.util.spec_from_file_location('ha_' + name, os.path.join(HA, name + '.py'))
        m = importlib.util.module_from_spec(s)
        s.loader.exec_module(m)
    finally:
        sys.argv = alt
        os.chdir(ordner)
    return m


def streifen(bilder, y, x):
    o = np.zeros((2 * Z, 24 * Z, 4), np.uint8)
    for i, b in enumerate(bilder):
        r, k = divmod(i, 24)
        b = np.array(b).astype(np.uint8)
        o[r * Z + y:r * Z + y + b.shape[0], k * Z + x:k * Z + x + b.shape[1]] = b
    return o


def passe(ziel, bilder, maske):
    """Das Bild, das samt Verschiebung am besten auf den Kopf passt."""
    return min(((int((np.abs(np.roll(b, (dy, dx), (0, 1)).astype(int) - ziel.astype(int)).sum(-1) * maske).sum()), i, dy, dx) for i, b in enumerate(bilder) for dy in range(-4, 5) for dx in range(-4, 5)))


def koepfe(idle):
    grund = np.array(Image.open(os.path.join(Q, 'grund.png')).convert('RGBA'))
    K = []
    for i, felder in enumerate(KOPF):
        o = np.zeros((Z, Z, 4), np.uint8)
        for y0, y1, x0, x1 in felder:
            o[y0:y1 + 1, x0:x1] = grund[y0:y1 + 1, i * Z + x0:i * Z + x1]
        K.append(o)
    zu = [k.copy() for k in K]
    da = [k[..., 3] > 0 for k in K]
    blinzeln = [idle[Z:2 * Z, (i - 24) * Z:(i - 23) * Z] for i in (30, 31)]      # beide Augen zu
    _, i, dy, dx = passe(K[0], blinzeln, da[0])
    zu[0] = np.where(da[0][..., None], np.roll(blinzeln[i], (dy, dx), (0, 1)), 0)
    seite = np.zeros((Z, Z, 4), np.uint8)
    seite[18:46, 15:51] = umfaerben(bild('e', 15))[:, ::-1]
    _, i, dy, dx = passe(K[2], [seite], da[2])
    zu[2] = np.where(da[2][..., None], np.roll(seite, (dy, dx), (0, 1)), 0)
    for x in (28, 29, 31, 32):                         # schräg: dieselben Lider wie vorn
        zu[1][29, x, :3], zu[1][30, x, :3] = rgb('f7bc97'), rgb('000200')
    return np.concatenate([np.concatenate(r, 1) for r in (K, [np.zeros_like(K[0])] * 5, zu)], 0)


if __name__ == '__main__':
    B = lade('beato')
    B.BUTTERFLIES = []
    idle = streifen([B.frame(i) for i in range(48)], 18, 19)
    M = lade('motive', ['v', 'beatogold'])
    M.BG_FLIES = []
    for name, a in (('alte-frames', alte_frames()), ('idle', idle), ('koepfe', koepfe(idle)), (os.path.join('..', 'skins', 'beato-the-golden-witch-idle'), streifen([M.f_beatogold(i) for i in range(48)], 13, 12))):
        Image.fromarray(a).save(os.path.join(Q, name + '.png'), optimize=True)
