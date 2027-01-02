# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Bilder der Objekte auf der Kampffläche (js/objekte.js). Ohne PixelLab.

  fx-fels      Karians Felsbrocken: der Fels aus dem Motiv „Rockfall“ des Spielgestalters (quellen/karian/rockfall.png), auf den Boden gestellt; 6 Bilder Wachsen × 3 Zustände (heil, rissig, fast hin)
  fx-stachel   Steinstacheln, selbst gepixelt: drei Formen × (Steinchen, zwei Bilder Herausschießen, steht, zwei Bilder Zerbröseln)

Aufruf: python3 arcade/the-pixel-cup/tools/objekte.py
"""
import os

import numpy as np
from PIL import Image

import figuren as F
from beato import BAYER, PAL, punkt, schreibe

Q = os.path.join(F.HIER, 'quellen', 'karian')
RAND = '08060c'
GRAU = ['f2ead8', 'd2c8b4', 'b0a592', '8f8474', '70675a', '504941', '332e2b']


def nah(h):
    c = np.array(F.rgb(h))
    return PAL[((F.lab(PAL) - F.lab(c)) ** 2).sum(-1).argmin()]


STUFEN = np.array([nah(h) for h in GRAU])
HELL = STUFEN.astype(float).mean(-1)


def fels():
    """Das Original ist 52 Pixel breit und hängt in der Luft (unten spitz): bis knapp unter die breiteste Stelle genommen, auf 31 Pixel verkleinert, unten gerundet und auf sieben Steintöne gerastert."""
    a = np.array(Image.open(os.path.join(Q, 'rockfall.png')).convert('RGBA'))[:54]
    zellen = [[], [], []]
    for g in (.26, .45, .66, .86, 1.06, 1):
        w, h = max(5, round(32 * g)), max(4, round(33 * g))
        b = np.array(Image.fromarray(a).resize((w, h), Image.BOX))
        voll = b[..., 3] > 120
        yy, xx = np.mgrid[:h, :w]
        unten = h - 1 - np.round((np.abs(xx - (w - 1) / 2) / (w / 2)) ** 2.6 * h * .16)
        voll &= yy <= unten
        l = b[..., :3].astype(float).mean(-1)
        l = (l - 128) * 1.7 + 104                     # kräftigere Kontraste, so klein trägt das Original sonst nicht
        l += np.clip(.5 - yy / h, -.5, .5) * 50 + np.clip(.5 - xx / w, -.5, .5) * 34
        l += (BAYER[yy % 4, xx % 4] / 15 - .5) * 16
        idx = np.abs(l[..., None] - HELL).argmin(-1)
        innen = np.zeros((h, w, 4), np.uint8)
        innen[voll, :3], innen[voll, 3] = STUFEN[idx][voll], 255
        for z in range(3):
            o = np.zeros((44, 44, 4), np.uint8)
            y0, x0 = 38 - h, 22 - w // 2
            o[y0:y0 + h, x0:x0 + w] = innen
            da = o[..., 3] > 0
            p = np.pad(da, 1)
            rand = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~da
            if z and g == 1:
                risse(o, da, z)
            o[rand] = (*F.rgb(RAND), 255)
            zellen[z].append(o)
    schreibe('fx-fels', zellen, ['heil', 'rissig', 'hin'], 50, [22, 36])


def risse(o, da, z):
    """Risse: dunkle Linie, rechts unten daneben eine Lichtkante."""
    L = [[(14, 9), (16, 13), (15, 17), (18, 21), (17, 26)], [(27, 14), (25, 18), (27, 22)]]
    if z > 1:
        L += [[(18, 21), (23, 24), (24, 30), (28, 34)], [(33, 18), (30, 22), (31, 28)], [(11, 22), (14, 25), (13, 31)], [(21, 8), (22, 12), (26, 14)]]
    for l in L:
        for (x0, y0), (x1, y1) in zip(l, l[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0))
            for i in range(n + 1):
                x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
                if da[y, x]:
                    o[y, x] = (*F.rgb(RAND), 255)
                    if da[y, x + 1] and tuple(o[y, x + 1, :3]) != F.rgb(RAND):
                        o[y, x + 1] = (*STUFEN[1], 255)


def stachel():
    """Schmale Nadeln: unten drei bis vier Pixel, ab der Mitte zwei, das letzte Drittel einer; links Licht, rechts Schatten, der dunkle Rand endet vor der Spitze (sonst wirkte sie stumpf)."""
    reihen = []
    for form, (hoehe, neig, breit) in enumerate(((10, 0, 4), (7, -1.4, 3), (8, 1.4, 3))):
        zeile = []
        for k in range(6):
            o = np.zeros((18, 13, 4), np.uint8)
            spitze = 99
            if k == 0:                                 # Steinchen
                for x, y, h in ((5, 14, 1), (6, 14, 2), (5, 15, 3), (6, 15, 4)):
                    o[y, x] = (*STUFEN[h], 255)
            else:
                h = int([0, hoehe * .45, hoehe * 1.15, hoehe, hoehe * .7, hoehe * .3][k])
                spitze = 15 - round(h * .55)
                for y in range(h):
                    p = y / h if k < 3 else y / hoehe  # 0 unten, 1 Spitze
                    b = max(1, round(breit * (1 - p * 1.35)))
                    x0 = round(6 + neig * p - (b - 1) / 2)
                    for i in range(b):
                        t = (1 if b == 1 else .4 + i / (b - 1) * 4.2) + (1 - p) * .9 + (BAYER[y % 4, (x0 + i) % 4] / 15 - .5) * .9 - (p > .75)
                        if k >= 4 and BAYER[(y + form) % 4, (x0 + i) % 4] < (5 if k == 4 else 9):
                            continue
                        o[15 - y, x0 + i] = (*STUFEN[int(np.clip(round(t), 0, 6))], 255)
            da = o[..., 3] > 0
            p = np.pad(da, 1)
            rand = (p[:-2, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~da
            if k in (1, 2, 3):
                rand[:spitze] &= (p[1:-1, :-2] & ~da)[:spitze]      # oben nur noch die Schattenseite
            o[rand] = (*F.rgb(RAND), 255)
            zeile.append(o)
        reihen.append(zeile)
    schreibe('fx-stachel', reihen, ['gerade', 'links', 'rechts'], 45, [6, 15])


if __name__ == '__main__':
    fels()
    stachel()
