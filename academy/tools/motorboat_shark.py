#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Motorboot mit aufgemaltem Haimaul in acht Richtungen (Spielgestalter 1.1.2027: „damit man es ordentlich drehen kann“).

Aufruf (aus dem Repo-Wurzelverzeichnis):  python3 academy/tools/motorboat_shark.py
Liest    academy/tools/motorboat_shark_pixellab.png (5 Bilder à 128×128: S SE E NE N) und data/palette.json
Schreibt public/academy/assets/charsets/motorboat_shark.png        das ganze Boot, 8 Ansichten nebeneinander: S SE E NE N NW W SW (wie jedes Charset)
         public/academy/assets/charsets/motorboat_shark_front.png  nur was VOR jemandem im Boot liegt (Bordwand, Motor, Scheibe gerastert)
         public/academy/assets/charsets/motorboat_shark.json       Maße, Drehpunkt, Wasserlinie, Sitzplatz je Ansicht

Herkunft: E ist die Seitenansicht aus der Videoserie, Folge 7 (`bootBild` in scripts/film/partien/saoirse-ed/drehbuch.js, 92×40). Daraus drehte PixelLab
(/generate-8-rotations-v3, 128×128, Blick east) die übrigen Ansichten: zuerst N und SE (Saat 1), dann mit E, N und SE als Vorgabe (`direction_images`,
view „low top-down“) NE und S (Saat 11). NW, W und SW sind gespiegelt, damit beide Seiten gleich groß sind. Hier nur: Palette, Ausrichtung, Schichten.

Zeichnen mit Fahrer: 1. ganzes Boot, 2. Figur mit den Füßen auf `seat[r]` (Ansicht r der Figur), 3. Vorderschicht. Alles auf dem Drehpunkt (axisX, axisY).
Im Wasser: alles unter `water[r]` weglassen.
"""
import json
import os

import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CS = os.path.join(ROOT, 'public', 'academy', 'assets', 'charsets')
N, X0, Y0, W, H, AX, AY = 128, 16, 44, 96, 54, 64, 83             # Ausschnitt aus 128×128; Drehpunkt (Bootsmitte auf der Wasserlinie)

# je Ansicht: Sitz (Füße) und Wasserlinie auf 128×128; `vorn` = Vielecke, die zur Vorderschicht gehören, `hinten` = Kästen, die nie vor dem Fahrer liegen
ALLES = [(0, 0), (127, 0), (127, 127), (0, 127)]
BLICK = {
    'S': dict(sitz=(64, 72), wasser=87, vorn=[ALLES], hinten=[], glas=4),
    'SE': dict(sitz=(50, 76), wasser=88, vorn=[ALLES], hinten=[(20, 50, 42, 66), (42, 50, 55, 67)], glas=2),
    'E': dict(sitz=(49, 77), wasser=83, vorn=[ALLES], hinten=[], glas=0),
    'NE': dict(sitz=(57, 79), wasser=89, vorn=[[(20, 71), (26, 71), (53, 77), (82, 69), (110, 48), (127, 48), (127, 127), (0, 127)], [(31, 66), (43, 66), (43, 90), (31, 90)]], hinten=[], glas=0),
    'N': dict(sitz=(64, 80), wasser=92, vorn=[[(0, 77), (127, 77), (127, 127), (0, 127)], [(56, 71), (72, 71), (72, 96), (56, 96)]], hinten=[], glas=0),
}
REIHE = [('S', 0), ('SE', 0), ('E', 0), ('NE', 0), ('N', 0), ('NE', 1), ('E', 1), ('SE', 1)]


def lab(c):
    c = np.asarray(c, float) / 255
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    m = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.95047, 1, 1.08883])
    f = np.where(m > .008856, np.cbrt(m), 7.787 * m + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def main():
    pal = json.load(open(os.path.join(ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']
    pal = np.array([[int(c['hex'][i:i + 2], 16) for i in (1, 3, 5)] for c in pal])
    pal = pal[~((pal[:, 2] > 225) & (pal[:, 0] < 100))]                        # kein grelles Blau: die Scheibe bleibt im Ton des Originals (#7db8f0)
    roh = np.array(Image.open(os.path.join(ROOT, 'academy', 'tools', 'motorboat_shark_pixellab.png')).convert('RGBA'))
    yy, xx = np.mgrid[0:N, 0:N]
    ganz, vorn = {}, {}
    for k, n in enumerate(('S', 'SE', 'E', 'NE', 'N')):
        a = roh[:, k * N:(k + 1) * N].copy()
        da = a[..., 3] > 127
        a[~da] = 0
        f, inv = np.unique(a[da][:, :3], axis=0, return_inverse=True)
        nah = pal[((lab(f)[:, None] - lab(pal)[None]) ** 2).sum(-1).argmin(1)]
        a[da] = np.concatenate([nah[inv.ravel()], np.full((da.sum(), 1), 255)], 1)
        xs = np.nonzero(da.any(0))[0]
        a = np.roll(a, AX - int(round((xs[0] + xs[-1] + 1) / 2)), axis=1)      # Bootsmitte auf den Drehpunkt
        b = BLICK[n]
        m = Image.new('1', (N, N))
        for v in b['vorn']:
            ImageDraw.Draw(m).polygon(v, fill=1)
        m = np.array(m)
        for x0, y0, x1, y1 in b['hinten']:
            m[y0:y1 + 1, x0:x1 + 1] = False
        if b['glas']:                                                          # durch die Scheibe sieht man den Fahrer: Raster statt Alpha (2 = jedes zweite, 4 = nur jedes vierte Pixel bleibt)
            r, g, bl = (a[..., i].astype(int) for i in range(3))
            m &= ~((bl > 200) & (bl - r > 60) & (yy < 72) & ((xx + yy) % 2 == 0 if b['glas'] == 2 else (xx % 2 == 1) | (yy % 2 == 1)))
        ganz[n], vorn[n] = a, np.where(m[..., None], a, 0).astype(np.uint8)
    blatt, front, sitz, wasser = [], [], [], []
    for n, sp in REIHE:
        for quelle, ziel in ((ganz, blatt), (vorn, front)):
            a = quelle[n][:, ::-1] if sp else quelle[n]
            s = a[Y0:Y0 + H, X0:X0 + W]
            assert (s[..., 3] > 0).sum() == (a[..., 3] > 0).sum(), (n, 'Ausschnitt zu klein')
            ziel.append(s)
        x, y = BLICK[n]['sitz']
        sitz.append([(2 * AX - x if sp else x) - X0, y - Y0])
        wasser.append(BLICK[n]['wasser'] - Y0)
    Image.fromarray(np.concatenate(blatt, 1)).save(os.path.join(CS, 'motorboat_shark.png'))
    Image.fromarray(np.concatenate(front, 1)).save(os.path.join(CS, 'motorboat_shark_front.png'))
    m = {'name': 'motorboat_shark', 'sheet': 'motorboat_shark.png', 'frontSheet': 'motorboat_shark_front.png', 'frameWidth': W, 'frameHeight': H, 'frames': 8, 'layout': 'horizontal',
         'axisX': AX - X0, 'axisY': AY - Y0, 'directions': ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'], 'degreesPerFrame': 45, 'seat': sitz, 'water': wasser,
         'note': 'Motorboot mit Haimaul, erzeugt von academy/tools/motorboat_shark.py (nicht von Hand ändern). Richtung = wohin der Bug zeigt; S = zur Kamera. '
                 'Mit Fahrer: Boot, Figur (Füße auf seat), frontSheet darüber. water = Wasserlinie je Ansicht.'}
    with open(os.path.join(CS, 'motorboat_shark.json'), 'w', encoding='utf-8') as fh:
        json.dump(m, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print('motorboat_shark: 8 Ansichten à', W, '×', H)


if __name__ == '__main__':
    main()
