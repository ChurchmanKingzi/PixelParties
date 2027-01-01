#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Saoirse im billigen Haifisch-Kostüm (Spielgestalter 1.1.2027): zweite Fassung ihrer Figur, Kennung `saoirse_shark`.

Aufruf (aus dem Repo-Wurzelverzeichnis):  python3 academy/tools/saoirse_shark.py [--sheet <png>]
Liest    public/academy/assets/charsets/saoirse.png (8 Ansichten à 20×27: S SE E NE N NW W SW), data/palette.json und
         academy/tools/saoirse_shark_pixellab.png (8 × 64×64; Originalbild liegt dort bei (22, 26))
Schreibt public/academy/assets/charsets/saoirse_shark.png/.json und public/academy/assets/sprites/saoirse_shark.png (= Ansicht S)

Der Entwurf stammt von PixelLab (/edit-images-v2, alle acht Ansichten in einem Auftrag, Saat 2; `aendern` in arcade/moe-wars/tools/pixellab.py):
„Dress the girl in a very cheap, baggy, home-made shark costume: a one-piece felt suit in slate gray-blue with a white belly … a huge gray shark-head hood with …
big white triangular felt teeth hanging around the face opening. A floppy gray shark dorsal fin … Her long wild curly bright orange hair still pours out of
the hood … Keep her face …“. Der Spielgestalter hat ihn aus drei Entwürfen ausgewählt; nur Augen und Gesicht stimmten nicht in jeder Ansicht.
Hier wird darum nur: (1) das GESICHT in jeder Ansicht durch die Originalpixel ersetzt (Augen, Brauen, Haut, Kinn; liegt deckungsgleich), (2) das Haar auf
Saoirses eigene Haarfarben und der Filz auf die Spielpalette eingerastet, (3) die SCHRÄGEN Ansichten (SE, NE) ersetzt: Im Entwurf waren sie fast gleich der
Vorder- bzw. Rückansicht (Spielgestalter 1.1.2027). Sie kommen aus einer echten Drehung der korrigierten Vorderansicht (`drehen`, /generate-8-rotations-v3,
Saat 3); die Kapuzenflosse, die dort fehlt, ist die der Seitenansicht. SW und NW sind SE und NE gespiegelt (Bilder 5 und 7 der Vorlage sind leer).
"""
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
A = os.path.join(ROOT, 'public', 'academy', 'assets')
X0, Y0, W, H, OX, OY = 18, 22, 28, 31, 22, 26                     # Ausschnitt der 64×64-Bilder (Drehachse 32 → 14, Sohle = letzte Zeile); Lage des Originals
rgb = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
HAAR = np.array([rgb(c) for c in ('#732910', '#963210', '#c85218', '#ea762a', '#fca858', '#ffd89a')])
HAUT = np.array([rgb(c) for c in ('#593124', '#b6764e', '#d2986a', '#e8ba8a')])
GESICHT = {tuple(int(v) for v in c) for c in HAUT} | {tuple(rgb(c)) for c in ('#f6ffff', '#1a967c', '#6cdcb4', '#311800')}   # dazu Augenweiß, Iris, Brauen


def lab(c):
    c = np.asarray(c, float) / 255
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    m = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.95047, 1, 1.08883])
    f = np.where(m > .008856, np.cbrt(m), 7.787 * m + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def naechste(c, pal):
    return pal[((lab(c)[None] - lab(pal)) ** 2).sum(-1).argmin()]


def palette():
    p = json.load(open(os.path.join(ROOT, 'data', 'palette.json'), encoding='utf-8'))
    p = p if isinstance(p, list) else p.get('farben') or p.get('colors')
    p = np.array([rgb(c if isinstance(c, str) else c['hex']) for c in p])
    l = lab(p)
    return p[(np.hypot(l[:, 1], l[:, 2]) < 15) & (l[:, 2] < 3) & (np.abs(l[:, 1]) < 5)]      # nur die grauen und graublauen Töne


def flosse(a, seite, i):
    """Kapuzenflosse der Seitenansicht (Spalten 19–25, Zeilen 29–36): schräg vorn halb hinter der Kapuze, schräg hinten davor."""
    dx = 1 if i == 1 else 3
    for y in range(29, 37):
        for x in range(19, 26):
            if seite[y, x, 3] and (i == 3 or not a[y, x + dx, 3]):
                a[y, x + dx] = seite[y, x]
    return a


def main():
    roh = np.array(Image.open(os.path.join(ROOT, 'academy', 'tools', 'saoirse_shark_pixellab.png')).convert('RGBA'))
    orig = np.array(Image.open(os.path.join(A, 'charsets', 'saoirse.png')).convert('RGBA'))
    filz, merk, fertig = palette(), {}, {}
    for i in (0, 2, 1, 3, 4, 5, 6, 7):                            # E vor SE/NE (Flosse)
        a = roh[:, i * 64:(i + 1) * 64].copy() if i not in (5, 7) else fertig[8 - i][:, ::-1].copy()
        if i == 3:
            a = np.roll(a, 1, axis=0)                             # steht in der Drehung 1 px zu hoch
        for y, x in zip(*np.nonzero(a[..., 3])) if i not in (5, 7) else ():
            c = tuple(int(v) for v in a[y, x, :3])
            if c not in merk:
                _, la, lb = lab(np.array(c))
                merk[c] = naechste(np.array(c), filz) if np.hypot(la, lb) < 14 or lb < 0 else naechste(np.array(c), HAAR)   # Haut kommt nur aus dem Original (unten)
            a[y, x] = (*merk[c], 255)
        if i in (1, 3):
            a = flosse(a, fertig[2], i)
        if i == 3:
            a[34:36, 38] = [(*HAAR[1], 255), (*HAAR[0], 255)]     # Lücke in der Strähne
            a[34:36, 39] = (*HAAR[0], 255)
        o = orig[:, i * 20:(i + 1) * 20]
        if i not in (3, 4, 5):                                    # Rücken: kein Gesicht
            vor = {1: 1, 7: -1}.get(i, 0)                         # in der Drehung sitzt das Gesicht 1 px weiter vorn
            for y in range(8, 14):                                # Brauen bis Kinn
                for x in range(20):
                    if o[y, x, 3] and tuple(int(v) for v in o[y, x, :3]) in GESICHT:
                        a[OY + y, OX + x + vor] = o[y, x]
        assert a[..., 3].any(1).nonzero()[0].max() == Y0 + H - 1 and not np.delete(a[..., 3], np.s_[X0:X0 + W], axis=1).any(), i
        if i == 1:                                                # Reste von PixelLabs Auge und Braue neben dem Gesicht werden Haar
            for y in range(33, 37):
                for x in range(36, 39):
                    c = tuple(int(v) for v in a[y, x, :3])
                    if c not in GESICHT and c not in {tuple(int(v) for v in q) for q in HAAR}:
                        a[y, x] = (*HAAR[1], 255)
        fertig[i] = a
    bilder = [fertig[i][Y0:Y0 + H, X0:X0 + W] for i in range(8)]
    blatt = np.concatenate(bilder, axis=1)
    if '--sheet' in sys.argv:
        Image.fromarray(blatt).save(sys.argv[sys.argv.index('--sheet') + 1])
    Image.fromarray(blatt).save(os.path.join(A, 'charsets', 'saoirse_shark.png'))
    Image.fromarray(bilder[0][1:]).save(os.path.join(A, 'sprites', 'saoirse_shark.png'))
    with open(os.path.join(A, 'charsets', 'saoirse.json'), encoding='utf-8') as fh:
        m = json.load(fh)
    m.update(name='saoirse_shark', sheet='saoirse_shark.png', frameWidth=W, frameHeight=H, axisX=W / 2,
             note='Saoirse im Haifisch-Kostüm, erzeugt von academy/tools/saoirse_shark.py (nicht von Hand ändern). Richtung = wohin sie schaut; S = zur Kamera.')
    with open(os.path.join(A, 'charsets', 'saoirse_shark.json'), 'w', encoding='utf-8') as fh:
        json.dump(m, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print('saoirse_shark: 8 Ansichten à', W, '×', H, '·', len(np.unique(blatt[blatt[..., 3] > 0][:, :3], axis=0)), 'Farben')


if __name__ == '__main__':
    main()
