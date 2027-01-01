# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Arenen, Pokal und Titel backen, alles in Farben von data/palette.json.

  sprites/arena-<name>.png     400×256, Anzeige doppelt so groß; die Kampffläche dazu steht in js/arenen.js
  sprites/arena-<name>-klein.png  182×118, Vorschau in der Auswahl
  sprites/pokal.png            der Pokal, hier gemalt (Titel, Siegerehrung)
  sprites/hp.png               das HP-Symbol von Pixel Parties
  sprites/titel.png            320×180, das Stadion mit dem Pokal auf dem Sockel; sprites/titel-start.png dasselbe doppelt so groß (überbrückt das Laden)
Quellen: quellen/arenen/*.png von PixelLab (/create-image-pixflux, 400×256, als `init_image` eine grobe Skizze der Kampffläche mit `init_image_strength` 40 bis 70:
So liegt der Boden genau da, wo er soll). Aufruf: python3 arcade/the-pixel-cup/tools/arenen.py
"""
import importlib.util
import json
import os

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
Q, ZIEL = os.path.join(HIER, 'quellen', 'arenen'), os.path.join(HIER, '..', 'sprites')
_s = importlib.util.spec_from_file_location('kulissen', os.path.join(HIER, '..', '..', 'hour-of-the-beast', 'tools', 'kulissen.py'))
kulissen = importlib.util.module_from_spec(_s)
_s.loader.exec_module(kulissen)
rasten = kulissen.rasten


def arenen():
    for n, k in (('ring', .84), ('hoehle', 1.0), ('plateau', .9)):      # k: etwas dunkler als das Rohbild, damit sich Figuren und Feuer vom Boden abheben
        a = np.array(Image.open(os.path.join(Q, n + '.png')).convert('RGB')).astype(float)
        Image.fromarray(rasten(a * k, 7)).save(os.path.join(ZIEL, f'arena-{n}.png'), optimize=True)
        v = Image.fromarray((a * k).astype(np.uint8)).resize((188, 120), Image.BOX).crop((3, 0, 185, 118))
        Image.fromarray(rasten(np.array(v).astype(float), 5)).save(os.path.join(ZIEL, f'arena-{n}-klein.png'), optimize=True)


# Der Pokal ist selbst gemalt, in der Machart der Gegenstände auf den Karten (kleine Form, dunkle Kontur, harte Töne, 2×2-Raster statt Verlauf): das Gold der Münze
# (data/palette-fest.json), Edelsteine, Sockel aus lila Stein. Ein erster von PixelLab sah nach Clipart aus (Spielgestalter 1.1.2027).
GOLD = ['#b62600', '#ee6428', '#f29a3e', '#fad54a', '#f7f7ad', '#ffffff']
STEIN = ['#1a1a2e', '#291f3d', '#3e3e51', '#59606e', '#808898', '#b9b9b9']
KONTUR = '#270d0c'
STEINE = [('#ef2929', '#8f0000', '#f9b3b3'), ('#1ca9fd', '#02398c', '#b3e8f9'), ('#5bbd7e', '#1a4128', '#b3f9cf'), ('#a159e9', '#47117e', '#f1e5fa'), ('#fc69c6', '#c80480', '#f8b4df')]
# halbe Breite je Zeile: Lippe, Kelch, Stiel mit Knauf, Fuß
KELCH = [15, 16, 16, 15, 14, 14, 14, 14, 14, 14, 14, 13, 13, 13, 12, 12, 11, 10, 9, 7, 5, 3, 3, 5, 5, 3, 3, 4, 6, 9, 11]
SOCKEL = [13, 14, 14, 14, 14, 14, 14, 16, 17, 17, 17]


def pokal():
    b, h = 56, len(KELCH) + len(SOCKEL) + 2
    f, m = np.full((h, b), -1), b // 2
    farbe = np.zeros((h, b, 4), np.uint8)
    hexe = lambda c: (*[int(c[i:i + 2], 16) for i in (1, 3, 5)], 255)
    raster2 = np.array([[.12, .62], [.87, .37]])
    def ton(y, x, w, ramp):                            # Zylinder mit Licht von links oben, Übergang im 2×2-Raster
        i = max(0, min(len(ramp) - 1.01, w))
        farbe[y, x] = hexe(ramp[int(i) + (1 if i % 1 > raster2[y % 2, x % 2] else 0)])
        f[y, x] = 1
    for y, w in enumerate(KELCH):
        for x in range(-w, w):
            u = (x + .5) / w
            v = 3.35 - 2.6 * max(0, u + .1) ** 1.5 - 1.5 * max(0, -u - .62) * 2 + (1.5 if -.62 < u < -.38 and w > 8 else 0) - (.5 if 15 < y < 21 else 0)
            if y in (0, 1):
                v += .6
            if y == 3 or y == 11:                      # Schatten unter der Lippe und unter dem Steinband
                v -= 1.3
            ton(y + 1, m + x, v, GOLD)
    for y, w in enumerate(SOCKEL):
        for x in range(-w, w):
            u = (x + .5) / w
            ton(len(KELCH) + 1 + y, m + x, 3.2 - 2.2 * max(0, u) - (.9 if y in (1, 6) else 0) + (1 if y in (0, 7) else 0) - (.8 if y == len(SOCKEL) - 1 else 0), STEIN)
    for s in (-1, 1):                                  # kantige Henkel, zwei Pixel dick
        weg = [(3, 15), (3, 16), (3, 17), (3, 18), (3, 19), (4, 20), (5, 21), (6, 22), (7, 22), (8, 22), (9, 22), (10, 22), (11, 21), (12, 20), (13, 19), (14, 18), (15, 17), (15, 16), (16, 15), (16, 14), (16, 13)]
        for n, (y, x) in enumerate(weg):
            for dy, dx in ((0, 0), (1, 0), (0, 1), (1, 1)):
                X = m + (x + dx if s > 0 else -x - 1 - dx)
                if f[y + dy, X] < 0 or f[y + dy, X] == 2:
                    licht = (dy == 0) + (dx == (1 if s < 0 else 0))
                    farbe[y + dy, X], f[y + dy, X] = hexe(GOLD[(1 if s > 0 else 2) + licht - (n > 12)]), 2
    for n, (hell, dunkel, glanz) in enumerate(STEINE):      # Steinband um den Kelch
        x = m + (-11, -6, -1, 4, 9)[n]
        for y, z in enumerate(('kkkk', 'kghk', 'khdk', 'kddk', 'kkkk')):
            for i, c in enumerate(z):
                X = x + i - 1
                if f[y + 5, X] == 1 and not (c == 'k' and (i in (0, 3)) and y in (0, 4)):
                    farbe[y + 5, X] = hexe({'k': '#7a1900', 'g': glanz, 'h': hell, 'd': dunkel}[c])
    for y in range(3):                                 # Goldschild am Sockel
        for x in range(-7, 7):
            farbe[len(KELCH) + 4 + y, m + x] = hexe(GOLD[4 if y == 0 and x < 2 else 3 if y < 2 and x < 4 else 2])
    voll = f > 0                                       # Kontur
    rand = ~voll & (np.pad(voll, 1)[2:, 1:-1] | np.pad(voll, 1)[:-2, 1:-1] | np.pad(voll, 1)[1:-1, 2:] | np.pad(voll, 1)[1:-1, :-2])
    farbe[rand] = hexe(KONTUR)
    o = Image.fromarray(farbe)
    return o.crop(o.getbbox())


def herz():
    """sprites/hp.png: das HP-Symbol von Pixel Parties, pixelgenau aus dem Rahmen der Heldenkarte (public/cardgen/sprites.png), dazu eine schwarze Kontur."""
    w = os.path.join(HIER, '..', '..', '..', 'public', 'cardgen')
    x, y, _, _ = json.load(open(os.path.join(w, 'sprites.json'), encoding='utf-8'))['rects']['frame.hero']
    a = np.array(Image.open(os.path.join(w, 'sprites.png')).convert('RGBA'))[y + 98:y + 104, x + 9:x + 16]
    o = np.zeros((8, 9, 4), np.uint8)
    da = np.zeros((8, 9), bool)
    da[1:7, 1:8] = (a[..., 0].astype(int) > a[..., 2].astype(int) + 30)      # Herz, nicht der lila Rahmen
    o[1:7, 1:8] = a
    rand = ~da & (np.pad(da, 1)[2:, 1:-1] | np.pad(da, 1)[:-2, 1:-1] | np.pad(da, 1)[1:-1, 2:] | np.pad(da, 1)[1:-1, :-2])
    o[~da] = 0
    o[rand] = (0, 0, 0, 255)
    Image.fromarray(o).save(os.path.join(ZIEL, 'hp.png'), optimize=True)


def titel():
    p = pokal()
    p.save(os.path.join(ZIEL, 'pokal.png'), optimize=True)
    h = Image.open(os.path.join(Q, 'halle.png')).convert('RGB')
    z = np.array(h).max(2).max(1)
    y = [i for i, v in enumerate(z) if v > 60]
    print('Halle', y[0], y[-1], 'Pokal', p.size)
    a = np.array(h).astype(float)
    a[:y[0]] = a[y[0]:y[0] + 1].mean(1, keepdims=True) * np.linspace(.2, 1, y[0])[:, None, None]      # schwarzer Balken oben läuft in den Nachthimmel aus
    a[140:] *= np.clip(np.linspace(1, -.25, 180 - 140), .03, 1)[:, None, None]                         # und unten ins Dunkel (dort stehen die Knöpfe)
    t = Image.fromarray(rasten(a, 8))
    t.save(os.path.join(ZIEL, 'titel.png'), optimize=True)
    return t, p


if __name__ == '__main__':
    arenen()
    herz()
    t, p = titel()
    t.paste(p, (160 - p.width // 2, 138 - p.height), p)
    t.save(os.path.join(ZIEL, 'titel.png'), optimize=True)
    t.resize((640, 360), Image.NEAREST).save(os.path.join(ZIEL, 'titel-start.png'), optimize=True)
