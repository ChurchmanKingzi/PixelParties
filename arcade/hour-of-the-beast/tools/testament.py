# -*- coding: utf-8 -*-
"""HOUR OF THE BEAST: sprites/testament.png, Erwins Testament als beschriebener Papierbogen (Spielgestalter 2.1.2027), 1:1 für die Leinwand von 640×360.

Papier: Licht von oben links, zwei Knicke quer und einer längs, ein Becherrand, vergilbte Ränder, umgeschlagene Ecke; Tonstufen aus PAPIER, dazwischen Bayer-Raster.
Schrift: La Belle Aurore (quellen/schrift/, SIL Open Font License), auf harte Pixel gesetzt. Der Text steht wörtlich in daten/texte.json (t0837 bis t0841), dazu Abschied und
Unterschrift, die Kris danach nur beschreibt (t0842). Aufruf: python3 arcade/hour-of-the-beast/tools/testament.py
"""
import json
import math
import os
import random

from PIL import Image, ImageDraw, ImageFont

HIER = os.path.dirname(os.path.abspath(__file__))
B, H, RAND = 334, 344, 25
PAPIER = ['#5a341a', '#8a5f3c', '#b98f5e', '#d9b683', '#e7cb9c', '#f7e0b5', '#fff3d8']
TINTE = ['#1a1a2e', '#4a4560']
B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
ABSCHIED = 'Please forgive me, all of you. And thank you, for everything.'
with open(os.path.join(HIER, '..', '..', '..', 'data', 'palette.json'), encoding='utf-8') as _f:
    PALETTE = [tuple(int(c['hex'][i:i + 2], 16) for i in (1, 3, 5)) for c in json.load(_f)['farben']]


def fest(h):
    """Nächste Farbe der Palette."""
    q = [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    return min(PALETTE, key=lambda p: 2 * (p[0] - q[0]) ** 2 + 4 * (p[1] - q[1]) ** 2 + 3 * (p[2] - q[2]) ** 2)


def papier():
    zufall = random.Random(7)
    def welle(n):
        p = [zufall.uniform(0, 6.3) for _ in range(3)]
        return [1.6 + .9 * math.sin(i / 23 + p[0]) + .7 * math.sin(i / 7.3 + p[1]) + .5 * math.sin(i / 3.1 + p[2]) for i in range(n)]
    links, rechts, oben, unten = welle(H), welle(H), welle(B), welle(B)
    stufen, im = [fest(c) for c in PAPIER], Image.new('RGBA', (B, H))
    quer, laengs, ecke = (round(H * .345), round(H * .68)), round(B * .51), 26
    felder = {(0, 0): .32, (0, 1): .05, (1, 0): -.06, (1, 1): .18, (2, 0): .14, (2, 1): -.18}      # jedes Feld zwischen den Knicken steht etwas anders im Licht
    for y in range(H):
        for x in range(B):
            if x < links[y] or x > B - 1 - rechts[y] or y < oben[x] or y > H - 1 - unten[x]:
                continue
            e = (B - x) + (H - y)                                                # Abstand zur Ecke unten rechts
            if e < ecke:
                continue
            k = x + 5 * math.sin(y / 60)
            w = 5.2 - .6 * x / B - .55 * y / H + felder[(y > quer[0]) + (y > quer[1]), int(k > laengs)]
            for q in quer:
                d = y - q + 1.4 * math.sin(x / 41)
                w += (-2.2 if 0 <= d < 1 else .7 if -2 <= d < 0 else -.8 * (1 - d / 9) if 1 <= d < 9 else 0)
            d = k - laengs
            w += (-1.7 if 0 <= d < 1 else .6 if -2 <= d < 0 else -.65 * (1 - d / 8) if 1 <= d < 8 else 0)
            rand = min(x - links[y], B - 1 - rechts[y] - x, y - oben[x], H - 1 - unten[x] - y)
            w -= 2.4 * max(0, 1 - rand / 10) ** 1.6
            r = math.hypot(x - 262, (y - 84) * 1.04) + 1.2 * math.sin(math.atan2(y - 84, x - 262) * 5)
            w -= (1.5 if 29 < r < 32 else .7 if 27 < r <= 29 or 32 <= r < 33.5 else .22 if r <= 27 else 0) * (1 if x + y > 335 else .5)      # Becherrand, links oben blasser
            w += .16 * math.sin(x * .9 + 3 * math.sin(y * .31)) * math.sin(y * .7 + x * .13)      # Fasern
            if e < ecke + 15 and x > B - ecke - 11 and y > H - ecke - 11:          # umgeschlagene Ecke: Rückseite, Schatten darunter
                t = (e - ecke) / 15
                w = 5.9 - 2.4 * t if t < .86 else 1.2
            w = max(0, min(len(stufen) - 1.01, w))
            im.putpixel((x, y), stufen[int(w) + (1 if (w % 1) * 16 > B4[(y & 3) * 4 + (x & 3)] + .5 else 0)] + (255,))
    return im


def umbruch(text, schrift, breite):
    zeilen, z = [], ''
    for w in text.split():
        if schrift.getlength((z + ' ' + w).strip()) > breite:
            zeilen.append(z)
            z = w
        else:
            z = (z + ' ' + w).strip()
    return zeilen + [z]


def schreibe(im, text, x, y, schrift, schraeg=0.0):
    """Text auf harte Pixel: kräftige Tinte, wo die Feder aufliegt, blassere am Strichrand."""
    a = Image.new('L', (B, 48))
    ImageDraw.Draw(a).text((4, 8), text, font=schrift, fill=255)
    q, t = a.load(), [fest(c) for c in TINTE]
    for v in range(48):
        for u in range(B):
            px, py = u + x - 4, v + y - 8 + round(u * schraeg)
            if q[u, v] > 70 and 0 <= px < B and 0 <= py < H and im.getpixel((px, py))[3]:
                im.putpixel((px, py), t[0 if q[u, v] > 125 else 1] + (255,))


if __name__ == '__main__':
    with open(os.path.join(HIER, '..', 'daten', 'texte.json'), encoding='utf-8') as f:
        T = json.load(f)
    roh = [T[f't{n:04d}']['text'].replace('*', '').strip('- ') for n in range(837, 842)]
    art = lambda g: ImageFont.truetype(os.path.join(HIER, 'quellen', 'schrift', 'LaBelleAurore.ttf'), g)
    im, schrift, gross = papier(), art(15), art(21)
    titel = roh[0].title().replace('And', 'and')
    schreibe(im, titel, round((B - gross.getlength(titel)) / 2), 12, gross, -.01)
    y = 45
    for absatz in roh[1:] + [ABSCHIED]:
        for z in umbruch(absatz, schrift, B - 2 * RAND):
            schreibe(im, z, RAND + (y * 7 % 3) - 1, y, schrift, -.006)
            y += 17
        y += 7
    print('Textende', y, 'von', H)
    schreibe(im, 'Erwin E. Mittler', B - 180, y - 3, art(21), -.03)
    im.save(os.path.join(HIER, '..', 'sprites', 'testament.png'))
