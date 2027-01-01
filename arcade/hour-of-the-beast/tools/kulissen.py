# -*- coding: utf-8 -*-
"""HOUR OF THE BEAST: Kulissen für Intro und Outro (quellen/pixellab/*.png, 320×128) und der Schriftzug des Titels, alles in Farben von data/palette.json.

  sprites/kulisse_<name>.png   320×128, Anzeige doppelt so groß
  sprites/ding_<name>.png      Gegenstände von PixelLab (Kuchentisch, Schild, Erdhügel) und das Gitter des Kerkers
  sprites/knall.png           Explosion (Mord im Ritualraum)
  sprites/maedchen.png         das erschrockene Mädchen von der Karte „First Contact“ (aus dem Kartenbild freigestellt)
  sprites/logo.png             „HOUR OF THE BEAST“: Serifen-Umriss, gerastert, Licht oben links, Blut läuft herunter
Aufruf: python3 arcade/hour-of-the-beast/tools/kulissen.py
"""
import json
import os
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HIER = os.path.dirname(os.path.abspath(__file__))
Q = os.path.join(HIER, 'quellen', 'pixellab')
ZIEL = os.path.join(HIER, '..', 'sprites')
WURZEL = os.path.abspath(os.path.join(HIER, '..', '..', '..'))
PAL = np.array([[int(c['hex'][i:i + 2], 16) for i in (1, 3, 5)] for c in json.load(open(os.path.join(WURZEL, 'data', 'palette.json'), encoding='utf-8'))['farben']], float)
B4 = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) / 16 - .47


def lab(a):
    a = np.asarray(a, float) / 255
    a = np.where(a > .04045, ((a + .055) / 1.055) ** 2.4, a / 12.92)
    x = a @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.9505, 1, 1.089])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


LAB = lab(PAL)


def rasten(a, streu=0):
    """Bild (H, B, 3) auf die Palette; streu = Stärke des Bayer-Rasters."""
    h, b = a.shape[:2]
    d = np.tile(B4, (h // 4 + 1, b // 4 + 1))[:h, :b, None] * streu
    l = lab(np.clip(a + d, 0, 255)).reshape(-1, 1, 3)
    nr = np.concatenate([((t - LAB[None]) ** 2).sum(-1).argmin(1) for t in np.array_split(l, 40)])
    return PAL[nr].reshape(h, b, 3).astype(np.uint8)


def kulissen():
    for n in ('sterne', 'wand', 'wurzel', 'lichtung', 'lava', 'asche', 'krater', 'kirchhof', 'kerker'):
        im = Image.open(os.path.join(Q, n + '.png')).convert('RGB')
        if n in ('wand', 'lava'):                      # schwarze Balken oben und unten weg
            a = np.array(im).max(2).max(1)
            y = [i for i, v in enumerate(a) if v > 40]
            im = im.crop((0, y[0], 320, y[-1] + 1)).resize((320, 128), Image.NEAREST) if n == 'wand' else im.crop((0, y[0], 320, y[-1] + 1))
            if im.height < 128:
                u = Image.new('RGB', (320, 128))
                u.paste(im, (0, 0))
                u.paste(im.crop((0, im.height - 1 - (128 - im.height), 320, im.height - 1)), (0, im.height))
                im = u
        a = np.array(im).astype(float)
        if n == 'lichtung':                            # Nachtgrün der Karten Demonic Invasion und First Contact
            g = a @ [.3, .59, .11]
            a = np.stack([g * .46 + a[..., 0] * .14, g * .52 + a[..., 1] * .16, g * .30 + a[..., 2] * .12], -1)
        if n == 'kerker':                              # die schwarzen Streifen oben und unten ohne Raster
            a[(np.arange(128) < 8) | (np.arange(128) >= 120)] = 0
        q = rasten(a, 5 if n == 'sterne' else 10)
        if n == 'kerker':
            q[(np.arange(128) < 8) | (np.arange(128) >= 120)] = 0
        Image.fromarray(q).save(os.path.join(ZIEL, f'kulisse_{n}.png'), optimize=True)


def dinge():
    """sprites/ding_<name>.png: Gegenstände von PixelLab, freigestellt, zugeschnitten und gerastert. ding_gitter.png: die Gitterstäbe des Kerkers, liegen vor den Gefangenen."""
    for n in ('kuchentisch', 'schild', 'erde1', 'erde2', 'lupe'):
        im = Image.open(os.path.join(Q, f'ding_{n}.png')).convert('RGBA')
        im.putalpha(im.getchannel('A').point(lambda v: 255 if v > 127 else 0))
        im = im.crop(im.getbbox())
        a = np.array(im)
        a[..., :3] = np.where(a[..., 3:] > 0, rasten(a[..., :3].astype(float), 6), 0)
        Image.fromarray(a).save(os.path.join(ZIEL, f'ding_{n}.png'))
    fertig, o = np.array(Image.open(os.path.join(ZIEL, 'kulisse_kerker.png')).convert('RGB')), np.zeros((128, 320, 4), np.uint8)
    for x in GITTER:
        o[24:111, x - 1:x + 2, :3], o[24:111, x - 1:x + 2, 3] = fertig[24:111, x - 1:x + 2], 255
    Image.fromarray(o).save(os.path.join(ZIEL, 'ding_gitter.png'))


GITTER = (57, 66, 76, 86, 95, 105, 115, 124, 193, 202, 212, 222, 231, 241, 251, 261)      # Mitte der Gitterstäbe im Kerkerbild


def knall():
    """sprites/knall.png: Explosion an der Wand des Ritualraums, 6 Bilder 96×96 (PixelLab: Feuerball, dann /animate-with-text-v3). Der Steinkranz am Boden fällt weg: unten das Spiegelbild der oberen Hälfte."""
    a = np.array(Image.open(os.path.join(Q, 'ding_knall.png')).convert('RGBA'))
    o = np.zeros_like(a)
    for n, mitte in enumerate(KNALLMITTE):              # jedes Bild um seine eigene Mitte gespiegelt, alle Mitten auf Zeile 51
        for d in range(mitte + 1):
            o[51 - d, n * 96:n * 96 + 96] = a[mitte - d, n * 96:n * 96 + 96]
            if 51 + d < 96:
                o[51 + d, n * 96:n * 96 + 96] = a[mitte - d, n * 96:n * 96 + 96]
    a = o
    a[..., 3] = np.where(a[..., 3] > 127, 255, 0)
    a[..., :3] = np.where(a[..., 3:] > 0, rasten(a[..., :3].astype(float), 6), 0)
    Image.fromarray(a).save(os.path.join(ZIEL, 'knall.png'))


KNALLMITTE = (52, 43, 37, 32, 26, 26)      # Zeile der Mitte des Feuerballs je Bild (er steigt auf)


def maedchen():
    a = np.array(Image.open(os.path.join(WURZEL, 'data', 'card-art', 'native', 'First_Contact.png')).convert('RGB')).astype(int)[12:39, 56:76]
    h, b = a.shape[:2]
    dunkel = a.sum(2) < 70
    frei, rand = np.zeros((h, b), bool), [(y, 0) for y in range(h)] + [(0, x) for x in range(b)] + [(h - 1, x) for x in range(b)] + [(y, b - 1) for y in range(h)]
    while rand:                                        # von außen alles Grün (und links den Baumstumpf) fluten
        y, x = rand.pop()
        if 0 <= y < h and 0 <= x < b and not frei[y, x] and not dunkel[y, x] and (x < 4 or (a[y, x, 1] >= a[y, x, 0] - 4 and a[y, x, 1] > a[y, x, 2] and a[y, x, 0] < 150)):
            frei[y, x] = True
            rand += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    o = np.zeros((h, b + 1, 4), np.uint8)
    o[:, :b, :3], o[:, :b, 3] = a, np.where(frei, 0, 255)
    for y in range(h):                                 # der Zopf ist auf der Karte am Bildrand gerade abgeschnitten: abrunden, dann wie überall schwarz umranden
        ende = b - round(4 * min(1, abs((y - 13.5) / 10.5)) ** 2.5)
        o[y, ende:] = 0
    voll = o[..., 3] > 0
    for y in range(h):
        for x in range(13, b + 1):
            if not voll[y, x] and (voll[y, x - 1] or (y and voll[y - 1, x]) or (y + 1 < h and voll[y + 1, x])):
                o[y, x] = (8, 6, 12, 255)
    Image.fromarray(o).save(os.path.join(ZIEL, 'maedchen.png'))


def logo():
    font = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
    def wort(t, gr):
        f = ImageFont.truetype(font, gr)
        x0, y0, x1, y1 = f.getbbox(t)
        im = Image.new('L', (x1 - x0, y1 - y0))
        ImageDraw.Draw(im).text((-x0, -y0), t, 255, font=f)
        return np.array(im) > 120
    oben, unten = wort('HOUR OF THE', 15), wort('BEAST', 46)
    b, h = max(oben.shape[1], unten.shape[1]) + 12, oben.shape[0] + unten.shape[0] + 24
    m, zeile = np.zeros((h, b), bool), np.zeros((h, b))
    def setze(w, y):
        x = (b - w.shape[1]) // 2
        m[y:y + w.shape[0], x:x + w.shape[1]] |= w
        zeile[y:y + w.shape[0], x:x + w.shape[1]] = np.linspace(0, 1, w.shape[0])[:, None]
    setze(oben, 3)
    setze(unten, oben.shape[0] + 8)
    r = random.Random(7)                               # Bluttropfen an den Unterkanten
    kanten = [x for x in range(b) if m[oben.shape[0] + 8 + unten.shape[0] - 1, x]]
    for x in r.sample(kanten, 9):
        y = oben.shape[0] + 8 + unten.shape[0]
        n = r.randint(2, 11)
        for i in range(n):
            m[y + i, x:x + (2 if i < n - 2 or n < 4 else 2)] = True
            zeile[y + i, x:x + 2] = .9
    TON = np.array([[0xff, 0x8a, 0x6a], [0xe7, 0x3b, 0x41], [0xb0, 0x18, 0x1c], [0x8b, 0x0d, 0x0d], [0x52, 0x0a, 0x0c]], float)
    o = np.zeros((h, b, 4), np.uint8)
    for y in range(h):
        for x in range(b):
            if m[y, x]:
                w = zeile[y, x] * 3.2 + .5
                if y and x and not (m[y - 1, x] and m[y, x - 1]):
                    w = max(0, w - 1.3)
                if y + 1 < h and x + 1 < b and not (m[y + 1, x] and m[y, x + 1]):
                    w += .9
                i = int(np.clip(np.floor(w + B4[y % 4, x % 4] + .47), 0, 4))
                o[y, x] = [*TON[i], 255]
            elif m[max(0, y - 1):y + 2, max(0, x - 1):x + 2].any():
                o[y, x] = [8, 6, 12, 255]
            elif m[max(0, y - 2):y, max(0, x - 2):x].any():
                o[y, x] = [0x27, 0x0d, 0x0c, 255]
    o[..., :3] = rasten(o[..., :3].astype(float))
    Image.fromarray(o).save(os.path.join(ZIEL, 'logo.png'))


if __name__ == '__main__':
    kulissen()
    dinge()
    knall()
    maedchen()
    logo()
