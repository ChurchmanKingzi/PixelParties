# -*- coding: utf-8 -*-
"""ARENA (Arbeitstitel): Figuren backen (Monia, Bartas): je Bewegung ein Blatt sprites/<figur>-<bewegung>.png + .json in acht Richtungen.

    python3 arcade/arena/tools/figuren.py            (braucht PIL, numpy; kein PixelLab, keine weiteren Zutaten)

Rohstoff: quellen/pixellab/<m|b>_<bewegung>_<richtung>_<saat>.png, von pixellab.py erzeugte Streifen (Bilder 64×64, Bild 0 = Grundhaltung).
AUSWAHL nennt je Bewegung und Richtung die Saat und die Bilder; 'x_2:3' = Bild 3 aus einer anderen Bewegung. Erzeugt sind s, sw, w, nw, n; die drei
rechten Ansichten sind gespiegelt (wie Monias Ansichten in MOE Wars). Bartas' Narbe wird dabei zurückgedreht, damit sie immer gleich läuft.

Jede Bewegung beginnt und endet in derselben Grundhaltung (Bild 0 der Idle), darum passt jede an jede. Aufbau in `teile`: [erstes Bild, Anzahl]; `schleife`
wiederholt sich, so lange der Zustand dauert. `dauer` = Millisekunden je Bild, `marken` = Bild, in dem der Schlag sitzt. `fuss` = Bodenpunkt in der Zelle.

JETPACK: In den Rohbildern leuchten die Unterseiten der beiden Düsen orange. Das ist eine Marke: Sie wird entfernt und wird zu `duesen`
[Reihe][Bild] = [[x, y, winkel], …] (winkel in Sechzehnteln, im Uhrzeigersinn, 4 = nach unten). Die Flammen sind ein eigenes Blatt
(monia-flamme, aus ihrer Original-Idle, in 16 Winkeln) und werden zur Laufzeit dort angesetzt; so kann das Spiel Schub und Helligkeit steuern.
"""
import json
import math
import os

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HIER, '..', '..', '..')
QUELLEN = os.path.join(HIER, 'quellen', 'pixellab')
ZIEL = os.path.join(HIER, '..', 'sprites')
Z = 64
FUSS = [32, 46]
SEITEN = ['s', 'sw', 'w', 'nw', 'n']
REIHEN = [('w', 1), ('sw', 1), ('s', 0), ('sw', 0), ('w', 0), ('nw', 0), ('n', 0), ('nw', 1)]     # r0 = rechts, im Uhrzeigersinn; 1 = gespiegelt


def alle(saat, bilder, **anders):
    """Gleiche Saat und Bilder für alle Richtungen; anders: je Richtung (saat, bilder)."""
    return {s: anders.get(s, (saat, bilder)) for s in SEITEN}


W6 = [1, 2, 3, 4, 6, 7]
STURZ = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12]
AUSWAHL = {
    'monia': {
        'idle': dict(b=alle(1, list(range(8))), dauer=[110] * 8, teile={'schleife': [0, 8]}),
        'flug': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8], s=(3, [1, 2, 3, 4, 5, 6, 7, 8])), dauer=[50, 50] + [80] * 6, teile={'an': [0, 2], 'schleife': [2, 6]}),
        'w': dict(b={'s': (2, [7, 3, 3, 4, 6, 7]), 'sw': (1, W6), 'w': (2, W6), 'nw': (3, [7, 1, 3, 4, 6, 7]), 'n': (3, [1, 3, 3, 4, 6, 7])},
                  dauer=[35, 45, 70, 70, 50, 50], teile={'an': [0, 1], 'aktiv': [1, 3], 'aus': [4, 2]}, marken={'schlag': 1}),
        'a': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15], n=(2, [1, 2, 4, 5, 6, 7, 7, 8, 9, 10, 12, 13, 14, 15])),
                  dauer=[60, 70, 70, 55, 60, 90, 45, 60, 80, 90, 90, 70, 60, 60],
                  teile={'kauern': [0, 3], 'steigen': [3, 3], 'sturz': [6, 1], 'einschlag': [7, 4], 'aus': [11, 3]}, marken={'schlag': 7}),
        's': dict(b={'s': (2, [1, 2, 3, 4, 5, 6, 9, 10, 11]), 'sw': (1, [1, 2, 3, 4, 5, 6, 9, 10, 11]), 'w': (1, [3, 3, 4, 5, 6, 7, 9, 10, 11]),
                     'nw': (2, ['flug_1:1', 'flug_1:2', 'flug_1:3', 'flug_1:4', 'flug_1:5', 'flug_1:6', 2, 1, 11]), 'n': (2, [1, 2, 5, 6, 7, 8, 9, 10, 11])},
                  dauer=[30, 30, 50, 50, 50, 50, 55, 55, 55], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 3]}, marken={'schlag': 2}),
        'd': dict(b={'s': (2, W6), 'sw': (2, [1, 2, 4, 5, 6, 7]), 'w': (1, W6), 'nw': (3, [1, 2, 4, 5, 6, 7]), 'n': (2, [1, 2, 4, 5, 6, 7])},
                  dauer=[35, 40, 60, 70, 55, 50], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'treffer': dict(b=alle(2, [1, 2, 3, 6, 7], s=(2, [3, 4, 5, 6, 7]), nw=(1, [1, 3, 4, 6, 7])), dauer=[40, 90, 90, 70, 60], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
        'schleudern': dict(b=alle(2, [1, 2, 3, 4, 5, 6, 9, 10, 11], s=(1, [2, 3, 4, 5, 6, 7, 9, 10, 11]), nw=(1, [2, 3, 4, 5, 6, 5, 8, 9, 10]), n=(2, [1, 3, 4, 5, 6, 5, 9, 10, 11])),
                           dauer=[40, 45, 75, 75, 75, 75, 60, 60, 60], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 3]}),
        'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
        'ko': dict(b=alle(1, STURZ, nw=(2, STURZ), n=(2, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12])), dauer=[90, 80, 80, 80, 80, 80, 90, 120, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
        'sieg': dict(b={'s': (2, list(range(1, 13)))}, dauer=[70] * 6 + [60, 80, 110, 110, 110, 400], teile={'an': [0, 11], 'schleife': [11, 1]}),
    },
    'bartas': {
        'idle': dict(b=alle(1, list(range(8))), dauer=[130] * 8, teile={'schleife': [0, 8]}),
        'lauf': dict(b={'s': (1, [1] + list(range(3, 10))), 'sw': (1, [1] + list(range(5, 12))), 'w': (1, [1] + list(range(3, 9))), 'nw': (1, [1] + list(range(4, 14))), 'n': (1, [1] + list(range(3, 10)))},
                     dauer=[50] + [0] * 10, zyklus=560, teile={'an': [0, 1], 'schleife': [1, 10]}),
        'w': dict(b=alle(1, W6, n=(3, [7, 1, 3, 4, 6, 7])), dauer=[60, 60, 90, 90, 60, 60], teile={'an': [0, 1], 'aktiv': [1, 3], 'aus': [4, 2]}, marken={'schlag': 1}),
        'a': dict(b=alle(1, [1, 2, 3, 5, 8, 12], n=(3, [1, 2, 3, 5, 10, 12])), dauer=[70, 80, 60, 60, 60, 60], teile={'an': [0, 2], 'schleife': [2, 4]}),
        'los': dict(b={'s': (2, ['s_1:3', 4, 5, 6, 7, 8]), 'sw': (2, ['s_1:3', 4, 5, 6, 7, 8]), 'w': (2, ['s_1:3', 4, 5, 6, 7, 8]), 'nw': (2, ['s_1:3', 4, 5, 6, 7, 8]), 'n': (2, ['s_1:3', 3, 4, 5, 7, 8])},
                    dauer=[70, 90, 140, 140, 80, 60], teile={'an': [0, 1], 'aktiv': [1, 3], 'aus': [4, 2]}, marken={'schlag': 1}),
        's': dict(b=alle(1, [1, 2, 3, 5, 6, 7, 8, 9, 10, 11], n=(1, [1, 2, 3, 5, 7, 8, 9, 9, 10, 11])), dauer=[50, 60, 80, 60, 60, 90, 90, 90, 90, 60],
                  teile={'an': [0, 4], 'aktiv': [4, 5], 'aus': [9, 1]}, marken={'schlag': 4}),
        'd': dict(b={'s': (2, W6), 'sw': (2, [2, 3, 4, 5, 6, 7]), 'w': (1, W6), 'nw': (1, [1, 4, 5, 5, 6, 7]), 'n': (2, W6)},
                  dauer=[60, 60, 70, 80, 60, 60], teile={'an': [0, 1], 'aktiv': [1, 3], 'aus': [4, 2]}, marken={'schlag': 1}),
        'treffer': dict(b=alle(2, [2, 3, 4, 6, 7], w=(2, [4, 5, 6, 6, 7])), dauer=[40, 90, 90, 70, 60], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
        'schleudern': dict(b={'s': (2, [1, 2, 4, 5, 6, 7, 'schleudern_1:8', 'schleudern_1:9', 'schleudern_1:10', 'schleudern_1:11']), 'sw': (2, [1, 2, 3, 4, 5, 6, 9, 10, 10, 11]),
                              'w': (2, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11]), 'nw': (1, [1, 2, 4, 5, 6, 7, 8, 9, 10, 11]), 'n': (2, [1, 2, 4, 5, 6, 7, 8, 9, 10, 11])},
                           dauer=[40, 45, 75, 75, 75, 75, 70, 90, 80, 70], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 4]}),
        'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
        'ko': dict(b=alle(1, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), dauer=[80, 80, 80, 80, 90, 90, 120, 120, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
        'sieg': dict(b={'s': (2, list(range(1, 13)))}, dauer=[60] * 4 + [110] * 5 + [70, 80, 400], teile={'an': [0, 11], 'schleife': [11, 1]}),
    },
}
# Strahl des Jetpacks: je Bild die Stärke (0 aus, 1 klein, 2 normal, 3 groß); `strahl` legt den Winkel fest (je Richtung, sonst für alle): im Flug zeigt er
# genau gegen die Flugrichtung, beim Rammstoß erst nach unten (Auftrieb), im Sturz nach oben. `eng` begrenzt den gemessenen Winkel um „nach unten“.
ZURUECK = {'s': 12, 'sw': 14, 'w': 0, 'nw': 2, 'n': 4}
SCHUB = {
    'idle': dict(schub=[2] * 8, eng=1), 'flug': dict(schub=[2] * 8, strahl=[None, ZURUECK] + [ZURUECK] * 6, eng=2), 'w': dict(schub=[2, 2, 2, 2, 2, 2], eng=2),
    'a': dict(schub=[1, 1, 2, 3, 3, 3, 3, 0, 0, 0, 1, 1, 2, 2], strahl=[4] * 6 + [12] + [4] * 7), 's': dict(schub=[2, 3, 3, 3, 3, 3, 2, 2, 2], strahl=[None] + [ZURUECK] * 5 + [None] * 3, eng=2),
    'd': dict(schub=[2] * 6, eng=2), 'treffer': dict(schub=[1, 1, 1, 1, 2], eng=3), 'schleudern': dict(schub=[1, 1, 1, 1, 1, 1, 1, 2, 2], eng=4), 'wackeln': dict(schub=[1, 2, 1, 1, 2, 1, 1, 2], eng=2),
    'ko': dict(schub=[1, 1, 1, 1, 0, 1, 0, 0, 0, 0], eng=4), 'sieg': dict(schub=[2] * 12, eng=1),
}
ORIGINAL = {'monia': 'cool-rescuer-monia', 'bartas': 'bomb-berserker-bartas'}
FLAMME = ['ca2c29', 'f47b22', 'f6e70e', 'f7f5b8', 'ffa5a5']
NARBE = (0x70, 0, 0)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lab(c):
    c = np.asarray(c, float) / 255
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    x = c @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.9505, 1, 1.089])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def palette(figur):
    """Die Farben der Original-Idle; ohne Flammen und Funkenregen, die gehören nicht zum Körper."""
    a = np.array(Image.open(os.path.join(ROOT, 'data', 'hero-animations', ORIGINAL[figur] + '.png')).convert('RGBA'))
    u, n = np.unique(a[a[..., 3] > 200][:, :3], axis=0, return_counts=True)
    l = [tuple(int(v) for v in c) for c in u[n >= 12]]
    if figur == 'monia':
        weg = {rgb(h) for h in FLAMME + ['b4f6ff']}
        return np.array([c for c in l if c not in weg])
    return np.array([c for c in l if not (c[0] > 190 and c[1] < 140 and c[2] < 90)] + [(150, 40, 40), (90, 10, 16)])      # dazu Mund und Zunge beim Schrei


def rasten(a, pal, schwelle=120):
    o = np.zeros_like(a)
    o[..., :3] = pal[((lab(a[..., :3])[..., None, :] - lab(pal)) ** 2).sum(-1).argmin(-1)]
    o[..., 3] = 255
    o[a[..., 3] < schwelle] = 0
    return o


def inseln(m):
    """Zusammenhängende Flächen (acht Nachbarn): Liste von Masken."""
    rest, l = {(int(y), int(x)) for y, x in zip(*np.nonzero(m))}, []
    while rest:
        offen, teil = [rest.pop()], []
        while offen:
            y, x = offen.pop()
            teil.append((y, x))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    if (y + dy, x + dx) in rest:
                        rest.discard((y + dy, x + dx))
                        offen.append((y + dy, x + dx))
        q = np.zeros(m.shape, bool)
        q[tuple(np.array(teil).T)] = True
        l.append(q)
    return l


def kruemel(a, mind=7):
    """Lose Pixel (mitgemalte Funken) entfernen; die Figur selbst ist die größte Insel."""
    l = inseln(a[..., 3] > 0)
    gr = max((i.sum() for i in l), default=0)
    for i in l:
        if i.sum() < mind and i.sum() < gr:
            a[i] = 0
    return a


def duesen_finden(a):
    """Orange Marke → ([x, y, Winkel in Grad], …); nimmt Marke und angemalte Flammenspitzen aus dem Bild."""
    r, g, b = (a[..., i].astype(int) for i in range(3))
    da = a[..., 3] > 100
    marke = da & (r > 170) & (b < 110) & (r - b > 105) & (((r - g > 45) & (g < 190)) | ((g >= 150) & (b < 90)))
    spitze = np.zeros_like(marke)
    hell = da & (a[..., :3].min(-1) > 170)
    for i in inseln(marke | hell):
        if (i & marke).any() and (i & hell).sum() < 40:
            nah = np.zeros_like(i)
            ys, xs = np.nonzero(i & hell)
            dunkel = da & ~hell & ~marke
            for y, x in zip(ys, xs):
                nah[y, x] = dunkel[max(0, y - 1):y + 2, max(0, x - 1):x + 2].sum() < 2
            spitze |= nah
    koerper = da & ~marke & ~spitze
    l = []
    for i in inseln(marke):
        if i.sum() < 3:
            continue
        kont = []
        for y, x in zip(*np.nonzero(i)):
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                if 0 <= y + dy < Z and 0 <= x + dx < Z and koerper[y + dy, x + dx] and a[y + dy, x + dx, :3].max() < 110:
                    kont.append((y, x, -dy, -dx))
        if kont:
            k = np.array(kont, float)
            l.append([k[:, 1].mean(), k[:, 0].mean(), math.degrees(math.atan2(k[:, 2].mean(), k[:, 3].mean())), int(i.sum())])
    a[marke | spitze] = 0
    return a, l


def spur(D):
    """Die Düsen über den ganzen Streifen verfolgen (Bild 0 zeigt alle); verdeckte aus den Nachbarbildern ergänzen, Winkel glätten."""
    start = sorted(sorted(D[0], key=lambda d: -d[3])[:2])
    T = [[s] + [None] * (len(D) - 1) for s in start]
    for f in range(1, len(D)):
        paare = []
        for i, t in enumerate(T):
            g = max(q for q in range(f) if t[q])
            paare += [(math.hypot(d[0] - t[g][0], d[1] - t[g][1]), i, j) for j, d in enumerate(D[f])]
        bi, bj = set(), set()
        for w, i, j in sorted(paare):
            if i not in bi and j not in bj and w <= 16:
                T[i][f] = D[f][j]
                bi.add(i)
                bj.add(j)
    diff = lambda a, b: (a - b + 180) % 360 - 180
    for t in T:
        da = [f for f, x in enumerate(t) if x]
        for f in range(len(t)):
            if t[f]:
                continue
            v, h = max((q for q in da if q < f), default=None), min((q for q in da if q > f), default=None)
            if v is None or h is None:
                t[f] = list(t[h if v is None else v])
            else:
                u = (f - v) / (h - v)
                t[f] = [t[v][0] * (1 - u) + t[h][0] * u, t[v][1] * (1 - u) + t[h][1] * u, t[v][2] + diff(t[h][2], t[v][2]) * u, 0]
        w = [x[2] for x in t]
        for f in range(1, len(t) - 1):                  # Median aus drei: ein einzelner Ausreißer lässt die Flamme nicht zucken
            d = sorted([diff(w[f - 1], w[f]), 0, diff(w[f + 1], w[f])])
            t[f][2] = w[f] + d[1]
    return [[[int(round(t[f][0])), int(round(t[f][1])), int(round(t[f][2] / 22.5)) % 16] for t in T] for f in range(len(D))]


def jacke(a):
    """Von hinten ist Monias Jacke schwarz: große weiße Flächen (das Modell zeigte dort ihr Hemd) werden zu Jackenstoff, Kragen und Gürtel bleiben."""
    for i in inseln((a[..., 3] > 0) & (a[..., :3].min(-1) > 190)):
        ys, xs = np.nonzero(i)
        if i.sum() > 13 or ys.max() - ys.min() >= 4:
            for y, x in zip(ys, xs):
                unten = y == ys.max() or not i[y + 1, x]
                a[y, x] = (*rgb('fefffc' if unten and ys.max() - y < 2 and i.sum() > 13 else '2f312e' if x < xs.mean() else '1f201e'), 255)
    mitte = np.nonzero(a[..., 3])[1].mean()
    for i in inseln((a[..., 3] > 0) & (a[..., :3].min(-1) > 190)):      # eine weiße Faust neben dem Körper bekommt Haut
        ys, xs = np.nonzero(i)
        if abs(xs.mean() - mitte) > 7:
            for y, x in zip(ys, xs):
                a[y, x] = (*rgb('fce7d6' if y == ys.min() else 'f7bc97'), 255)
    return a


_roh = {}


def streifen(figur, bew, seite, saat):
    """Ganzer Streifen, geputzt: (Bilder, Düsen)."""
    k = (figur, bew, seite, saat)
    if k not in _roh:
        im = np.array(Image.open(os.path.join(QUELLEN, f'{figur[0]}_{bew}_{seite}_{saat}.png')).convert('RGBA'))
        bilder, D, pal = [], [], PAL[figur]
        for i in range(im.shape[1] // Z):
            a = im[:, i * Z:(i + 1) * Z].copy()
            if figur == 'monia':
                a, d = duesen_finden(a)
                D.append(d)
            a = kruemel(rasten(a, pal))
            if figur == 'monia' and seite in ('nw', 'n'):
                a = jacke(a)
            bilder.append(a)
        _roh[k] = bilder, spur(D) if D else None
    return _roh[k]


def strahl(bew, k, seite, w):
    S = SCHUB[bew]
    fest = S.get('strahl', [None] * 99)[k]
    if fest is not None:
        return fest[seite] if isinstance(fest, dict) else fest
    d = (w - 4 + 8) % 16 - 8
    return (4 + max(-S['eng'], min(S['eng'], d))) % 16


def spiegeln(a, figur):
    o = a[:, ::-1].copy()
    if figur == 'bartas':                              # Narbe zurückdrehen: nur auf der Brust, nicht im Mund
        oben = np.nonzero(o[..., 3].any(1))[0]
        m = (o[..., :3] == NARBE).all(-1) & (o[..., 3] > 0)
        m[:(oben[0] if len(oben) else 0) + 11] = False
        ys, xs = np.nonzero(m)
        if len(xs) > 1 and xs.max() - xs.min() <= 9:
            s = xs.min() + xs.max()
            haut = rgb('f6bd7b')
            for y, x in zip(ys, xs):
                o[y, x] = (*haut, 255)
            for y, x in zip(ys, xs):
                if o[y, s - x, 3] and o[y, s - x, 0] > 150:
                    o[y, s - x] = (*NARBE, 255)
    return o


def backe(figur, bew):
    A = AUSWAHL[figur][bew]
    n = max(len(b) for _, b in A['b'].values())
    reihen = [(s, sp, f'r{i}') for i, (s, sp) in enumerate(REIHEN) if s in A['b']]
    blatt, duesen, zahl = np.zeros((Z * len(reihen), Z * n, 4), np.uint8), [], []
    for r, (s, sp, _) in enumerate(reihen):
        saat, l = A['b'][s]
        dz = []
        for k in range(n):
            q = l[min(k, len(l) - 1)]
            b, sa = (bew, saat) if isinstance(q, int) else q.split(':')[0].rsplit('_', 1)
            i = q if isinstance(q, int) else int(q.split(':')[1])
            bilder, D = streifen(figur, b, s, int(sa))
            a = spiegeln(bilder[i], figur) if sp else bilder[i]
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = a
            if D:
                l2 = [(x, y, strahl(bew, k, s, w)) for x, y, w in D[i]]
                dz.append([[Z - 1 - x, y, (8 - w) % 16] if sp else [x, y, w] for x, y, w in l2])
        duesen.append(dz)
        zahl.append(len(l))
    Image.fromarray(blatt).save(os.path.join(ZIEL, f'{figur}-{bew}.png'), optimize=True)
    m = {'sheet': f'{figur}-{bew}.png', 'frameWidth': Z, 'frameHeight': Z, 'frames': n, 'frameMs': A['dauer'][0], 'loop': 'schleife' in A['teile'], 'layout': 'horizontal',
         'reihen': [x[2] for x in reihen], 'richtungen': len(reihen), 'fuss': FUSS, 'dauer': A['dauer'], 'teile': A['teile'], 'marken': A.get('marken', {})}
    if 'zyklus' in A:                                  # Schrittzyklen sind je Richtung verschieden lang, dauern aber gleich lang
        m['zyklus'], m['zahl'] = A['zyklus'], [z - A['teile']['schleife'][0] for z in zahl]
    if figur == 'monia':
        m['duesen'], m['schub'] = duesen, SCHUB[bew]['schub']
    with open(os.path.join(ZIEL, f'{figur}-{bew}.json'), 'w', encoding='utf-8') as f:
        json.dump(m, f, ensure_ascii=False, separators=(',', ':'))


def flammen():
    """Monias Flamme aus der Original-Idle (linkes Triebwerk), 16 Bilder × 16 Winkel in drei Größen; Ansatz in der Zellmitte. Zeilen '1:0' … '3:15'."""
    im = np.array(Image.open(os.path.join(ROOT, 'arcade', 'moe-wars', 'sprites', 'monia-flug.png')).convert('RGBA'))[72:108]
    G, B, H = 72, 9, 20
    blatt = np.zeros((48 * G, 16 * G, 4), np.uint8)
    for k in range(16):
        f = im[:, k * 68:k * 68 + 34]
        m = np.zeros(f.shape[:2], bool)
        for c in FLAMME:
            m |= (f[..., :3] == rgb(c)).all(-1) & (f[..., 3] > 0)
        m[:, 15:] = False
        ys, xs = np.nonzero(m)
        q = np.zeros((H, B, 4), np.uint8)
        t = np.where(m[..., None], f, 0)[ys.min():ys.min() + H, xs.min():xs.min() + B]
        q[:t.shape[0], :t.shape[1]] = t
        heller = q.copy()                              # große Flamme: jede Farbe eine Stufe heißer, nur der Rand bleibt rot
        for alt, neu in ((FLAMME[2], FLAMME[3]), (FLAMME[1], FLAMME[2])):
            heller[(q[..., :3] == rgb(alt)).all(-1) & (q[..., 3] > 0)] = (*rgb(neu), 255)
        for g, (lang, breit) in enumerate(((.55, .7), (1, 1), (1.6, 1.2))):
            for w in range(16):
                a = math.radians(w * 22.5)
                dx, dy = math.cos(a), math.sin(a)
                for y in range(G):
                    for x in range(G):
                        u, v = x - G // 2, y - G // 2
                        i, j = math.floor((u * dx + v * dy) / lang + .5), math.floor((v * dx - u * dy) / breit + B / 2)
                        if 0 <= i < H and 0 <= j < B and q[i, j, 3]:
                            blatt[(g * 16 + w) * G + y, k * G + x] = (heller if g == 2 else q)[i, j]
    Image.fromarray(blatt).save(os.path.join(ZIEL, 'monia-flamme.png'), optimize=True)
    with open(os.path.join(ZIEL, 'monia-flamme.json'), 'w', encoding='utf-8') as f:
        json.dump({'sheet': 'monia-flamme.png', 'frameWidth': G, 'frameHeight': G, 'frames': 16, 'frameMs': 50, 'loop': True, 'layout': 'horizontal',
                   'reihen': [f'{g}:{w}' for g in (1, 2, 3) for w in range(16)]}, f, separators=(',', ':'))


PAL = {f: palette(f) for f in ORIGINAL}

if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for figur, T in AUSWAHL.items():
        for bew in T:
            backe(figur, bew)
    flammen()
