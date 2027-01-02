# -*- coding: utf-8 -*-
"""THE PIXEL CUP: alles Besondere an Beato außer ihren Bewegungen (die backt figuren.py). Ohne PixelLab, aus Originalen des Spielgestalters in quellen/beato/:

  fx-kaetzchen     das Kätzchen, in das sie Gegner verwandelt (kaetzchen.png, sein Sheet): Reihen r0 rechts, r2 vorn, r4 links, r6 hinten × 4 Bilder
  fx-falter        kleine goldene Falter seines Motivs L649 (falter.png): Reihen nach Flugrichtung (hoch, runter, rechts, links) × 4 Flügelstellungen, mit seiner Flügelkontur
  beato-falter     Butterfly Cloud: „Beato, the Eternal Butterfly“ (ewig.png, die Hero-Idle ohne Funken), acht Richtungen; von hinten die Flügel aus Motiv L096 (fluegel.png)
  beato-fluegel    ihre Flügel (L096) als eigene Ebene hinter bzw. auf dem Rücken, acht Richtungen und zwei liegende Lagen × 8 Stellungen eines Schlags
  fx-platzen, fx-glitzer, fx-verwandlung(-gross), fx-boe   selbst gepixelt: Seifenblase, Goldfunken, Verwandlungswolke, Windstoß (r0–r7)

Aufruf: python3 arcade/the-pixel-cup/tools/beato.py
"""
import json
import math
import os

import numpy as np
from PIL import Image

import figuren as F

Q, ZIEL, Z = os.path.join(F.HIER, 'quellen', 'beato'), F.ZIEL, 64
GESICHT = (8, 13)                                      # Spalten ihres Gesichts in der Falterform: werden nie gestaucht
PAL = np.array([[int(f['hex'][i:i + 2], 16) for i in (1, 3, 5)] for f in json.load(open(os.path.join(F.ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']])


def lade(n):
    return np.array(Image.open(os.path.join(Q, n + '.png')).convert('RGBA'))


# Selbst gepixelt, also streng in der Palette des Spiels. Kätzchen, Falter und Flügel sind Originale des Spielgestalters und behalten seine Farben.
GEPIXELT = {'fx-platzen', 'fx-glitzer', 'fx-verwandlung', 'fx-verwandlung-gross', 'fx-boe'}


def schreibe(name, reihen, namen, ms, anker, **mehr):
    """reihen: Liste (je Reihe) von Listen gleich großer Bilder."""
    h, w = reihen[0][0].shape[:2]
    n = max(len(r) for r in reihen)
    o = np.zeros((h * len(reihen), w * n, 4), np.uint8)
    for r, l in enumerate(reihen):
        for k in range(n):
            o[r * h:(r + 1) * h, k * w:(k + 1) * w] = l[k % len(l)]
    if name in GEPIXELT:
        da = o[..., 3] > 0
        u, k = np.unique(o[da][:, :3], axis=0, return_inverse=True)
        o[da, :3] = PAL[((F.lab(u)[:, None] - F.lab(PAL)) ** 2).sum(-1).argmin(-1)][k.reshape(-1)]
    Image.fromarray(o).save(os.path.join(ZIEL, name + '.png'), optimize=True)
    with open(os.path.join(ZIEL, name + '.json'), 'w', encoding='utf-8') as f:
        json.dump({'sheet': name + '.png', 'frameWidth': w, 'frameHeight': h, 'frames': n, 'frameMs': ms, 'loop': True, 'layout': 'horizontal', 'reihen': namen, 'anker': anker, **mehr}, f, ensure_ascii=False, separators=(',', ':'))


def kaetzchen():
    """Sein Sheet im Aufbau des RPG Makers: Zeilen hinten, rechts, vorn, links; Spalten Schritt, Mitte, Schritt."""
    a = lade('kaetzchen')
    a[(a[..., 0] == 32) & (a[..., 1] == 156) & (a[..., 2] == 0)] = 0
    a = np.pad(a, ((0, 0), (0, 1), (0, 0)))            # 71 → 72 Pixel
    zelle = lambda r, k: a[r * 31:r * 31 + 31, k * 24:k * 24 + 24]
    l = []
    for r in (1, 2, 3, 0):                             # r0 rechts, r2 vorn, r4 links, r6 hinten
        unten = max(np.nonzero(zelle(r, k)[..., 3])[0].max() for k in range(3))
        l.append([np.roll(zelle(r, k), (28 - unten, 0), (0, 1)) for k in (0, 1, 2, 1)])
    schreibe('fx-kaetzchen', l, ['r0', 'r2', 'r4', 'r6'], 110, [12, 29])


def um_mitte(a, c0, c1, links, rechts, breit):
    """Flügel zusammenklappen: Spalten links von c0 und rechts von c1 auf den Anteil links bzw. rechts stauchen (ganze Spalten, keine neuen Farben); die Außenkante bleibt."""
    h, w = a.shape[:2]
    o, m = np.zeros((h, breit, 4), np.uint8), breit // 2
    mitte = (c0 + c1) / 2
    for x in range(c0, c1 + 1):
        o[:, m + int(x - math.floor(mitte))] = a[:, x]
    for seite, n, f in ((-1, c0, links), (1, w - 1 - c1, rechts)):
        ziel = round(n * f)
        for k in range(1, ziel + 1):
            q = n if k == ziel else max(1, round(k / f))
            x, y = (c0 - q, m + c0 - math.floor(mitte) - k) if seite < 0 else (c1 + q, m + c1 - math.floor(mitte) + k)
            if 0 <= x < w and 0 <= y < breit:
                neu = a[:, x]
                o[:, int(y)] = np.where(neu[:, 3:] > 0, neu, o[:, int(y)])
    return o


SCHLAG = [1, .9, .7, .45, .3, .45, .7, .9]
# je Reihe r0–r7 die Breite der linken und rechten Flügel (Perspektive)
SICHT = [(1, .2), (1, .6), (1, 1), (.6, 1), (.2, 1), (.6, 1), (1, 1), (1, .6)]


def zelle(a, mitte_y, h, w):
    o = np.zeros((h, w, 4), np.uint8)
    y = mitte_y - a.shape[0] // 2
    o[y:y + a.shape[0]] = a[:, :w]
    return o


def falterform():
    """Als Figurenblatt (64er-Zellen, Füße bei [32, 46]), damit sie in Figur und Anzeige wie jede Bewegung läuft."""
    vorn, hinten = lade('ewig'), lade('fluegel')
    b = np.zeros((Z * 8, Z * 8, 4), np.uint8)
    for r in range(8):
        q, c = (hinten, (10, 13)) if r >= 5 else (vorn, GESICHT)
        for k, f in enumerate(SCHLAG):
            l, re = SICHT[r]
            if r in (0, 4):
                l, re = max(l, .55), max(re, .55)
            b[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = zelle(um_mitte(q, *c, l * f, re * f, Z), 33 + [0, 0, 1, 1, 0, -1, -1, 0][k], Z, Z)
    F.schreibe('beato', 'falter', b, [f'r{i}' for i in range(8)], dict(dauer=[55] * 8, teile={'schleife': [0, 8]}), {}, F.farben(vorn, hinten))      # eine eigene Figur mit eigener Palette: die seiner beiden Falter


def fluegel():
    a = lade('fluegel')
    reihen = [[zelle(um_mitte(a, 10, 13, l * f, r * f, 32), 16, 32, 32) for f in SCHLAG] for l, r in SICHT]
    for d in (1, -1):                                  # liegend: Scheitel nach links bzw. rechts
        reihen.append([np.rot90(x, d).copy() for x in reihen[2]])
    schreibe('beato-fluegel', reihen, [f'r{i}' for i in range(8)] + ['l', 'r'], 60, [16, 21])


def falter():
    a = lade('falter')
    inseln = sorted((m for m in F.inseln(a[..., 3] > 0) if 10 < m.sum() < 15), key=lambda m: (np.nonzero(m)[0].min(), np.nonzero(m)[1].min()))
    form = {}
    for m in inseln:
        ys, xs = np.nonzero(m)
        t = np.where(m[..., None], a, 0)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        if t.shape[1] == 5 and t.shape[0] == 4:
            form['hoch'] = t
        elif t.shape[1] == 5 and t.shape[0] == 3:
            form['runter'] = t
        elif t.shape == (4, 4, 4):
            form.setdefault('quer', t)
    reihen = []
    for t, flip in ((form['hoch'], 0), (form['runter'], 0), (form['quer'], 0), (form['quer'], 1)):
        t = t[:, ::-1] if flip else t
        h, w = t.shape[:2]
        zeile = []
        for s in ([list(range(w)), [0, w // 2, w - 1], [w // 2], [0, w // 2, w - 1]]):
            q = t[:, s]
            if len(s) == 1:                            # zusammengeklappt: ein schmaler Strich
                q = np.repeat(q, 1, 1)
                q[q[..., 3] == 0] = (*F.rgb('ffb656'), 255)
            o = np.zeros((9, 9, 4), np.uint8)
            y, x = (9 - q.shape[0]) // 2, (9 - q.shape[1]) // 2
            o[y:y + q.shape[0], x:x + q.shape[1]] = q
            voll = o[..., 3] > 0
            p = np.pad(voll, 1)
            rand = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~voll
            o[rand] = (*F.rgb('91501a'), 255)
            zeile.append(o)
        reihen.append(zeile)
    schreibe('fx-falter', reihen, ['hoch', 'runter', 'rechts', 'links'], 70, [4, 4])


# ---- Effekte, selbst gepixelt ---------------------------------------------------------------------------------------------------------------------------------
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
GOLD = ['ffffff', 'ffff87', 'ffe874', 'ffca59', 'e5b03e', '91501a']


def leer(h, w):
    return np.zeros((h, w, 4), np.uint8)


def punkt(o, x, y, farbe):
    x, y = int(round(x)), int(round(y))
    if 0 <= y < o.shape[0] and 0 <= x < o.shape[1]:
        o[y, x] = (*F.rgb(farbe), 255)


def stern(o, x, y, gr, hell='ffffff', farbe='ffe874'):
    for k in range(1, gr + 1):
        for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k)):
            punkt(o, x + dx, y + dy, farbe if k < 2 else 'ffca59')
    punkt(o, x, y, hell)


def platzen():
    """Seifenblase: prall mit Glanzlicht, dann reißt der Ring auf und zerfällt in Tröpfchen."""
    l = []
    for k in range(6):
        o = leer(17, 17)
        r = [3.2, 4.4, 5.2, 6, 6.6, 7.2][k]
        n = 48 if k < 2 else [0, 0, 12, 9, 8, 5][k]
        for i in range(n):
            w = i / n * 6.283 + k * .3
            x, y = 8 + math.cos(w) * r, 8 + math.sin(w) * r + (k > 3) * (k - 3)
            licht = math.cos(w - 3.93)
            punkt(o, x, y, 'ffffff' if licht > .6 else 'ffff87' if licht > 0 else 'ffca59' if licht > -.6 else 'e5b03e')
            if k in (2, 3):
                punkt(o, x + math.cos(w), y + math.sin(w), 'e5b03e')
        if k < 2:
            for dx, dy in ((-2, -2), (-1, -2), (-2, -1)):
                punkt(o, 8 + dx, 8 + dy, 'ffffff')
            punkt(o, 10, 10, 'ffe874')
        l.append(o)
    schreibe('fx-platzen', [l], ['r'], 45, [8, 8])


def glitzer():
    l = []
    for g in (0, 1, 2, 1, 0):
        o = leer(7, 7)
        stern(o, 3, 3, g)
        l.append(o)
    schreibe('fx-glitzer', [l], ['r'], 60, [3, 3])


def verwandlung(name='fx-verwandlung', g=.62):
    """Eine Wolke aus Ballen, oben links hell, unten rechts dunkler, die Übergänge gerastert; darin steigen Funken auf."""
    n, S, l = 9, int(52 * g) // 2 * 2, []
    ballen = [(x * g, y * g, r * g) for x, y, r in [(math.cos(i * .785) * (10 + i % 2), math.sin(i * .785) * (8 + i % 3), 6.5 + i * 5 % 3) for i in range(8)] + [(0, 1, 9), (-3, -2, 8)]]
    yy, xx = np.mgrid[:S, :S]
    for k in range(n):
        p, o = k / (n - 1), leer(S, S)
        auf = 1 - (1 - min(1, p * 2.2)) ** 2
        for bx, by, r in ballen:
            cx, cy, rr = S / 2 + bx * (.5 + auf * .9), S / 2 + by * (.5 + auf * .8) - p * 5, r * (.55 + auf * .6) * (1 - max(0, p - .45) * .9)
            d = np.hypot(xx - cx, yy - cy) / max(.5, rr)
            licht = -((xx - cx) + (yy - cy)) / max(.5, rr) * .7 + (BAYER[yy % 4, xx % 4] / 15 - .5) * .7
            weg = BAYER[yy % 4, xx % 4] < max(0, p - .45) * 27
            for von, farbe in ((9, None), (.55, 'ffffff'), (0, 'fce7d6'), (-.55, 'ffd6a3'), (-9, 'd19745')):
                if farbe:
                    m = (d <= 1) & ~weg & (licht >= von) & (licht < oben)
                    o[m] = (*F.rgb(farbe), 255)
                oben = von
            rand = (d <= 1) & (d > 1 - 1.1 / max(1, rr)) & ~weg & (licht < -.2)
            o[rand] = (*F.rgb('965f0c'), 255)
        for i in range(10):
            w, v = i * 2.4 + .7, (9 + i * 5 % 12) * g
            if .1 < p < .95:
                stern(o, S / 2 + math.cos(w) * v * (.4 + p * 1.1), S / 2 + math.sin(w) * v * (.4 + p) - p * 8, (i + k) % 3)
        l.append(o)
    schreibe(name, [l], ['r'], 45, [S // 2, S // 2])


def boe():
    """Drei hintereinander laufende Sicheln aus Wind, in der Mitte dick, an den Enden ausgefranst; dazwischen Goldstaub."""
    S, reihen = 56, []
    yy, xx = np.mgrid[:S, :S]
    for r in range(8):
        w, zeile = r * math.pi / 4, []
        u = (xx - S / 2) * math.cos(w) + (yy - S / 2) * math.sin(w)
        v = -(xx - S / 2) * math.sin(w) + (yy - S / 2) * math.cos(w)
        for k in range(6):
            o = leer(S, S)
            for i, (vor, halb, dick) in enumerate(((14, 19, 3.6), (4, 15, 2.8), (-6, 11, 2.2))):
                wand = vor + [0, 1, 2, 2, 1, 0][(k + i * 2) % 6] - (v / halb) ** 2 * 9        # Scheitel vorn, Enden nach hinten gebogen
                d = (wand - u) / (dick * np.clip(1 - (np.abs(v) / halb) ** 2, 0, 1) + .01)
                m = (np.abs(v) < halb) & (d >= 0) & (d <= 1)
                aus = np.abs(v) / halb * 16 - 8 > BAYER[yy % 4, xx % 4]
                for von, farbe in ((0, 'ffffff'), (.35, 'ccf5ff'), (.7, '9fd8ef')):
                    o[m & ~aus & (d >= von)] = (*F.rgb(NAH(farbe)), 255)
            for i in range(11):
                a, q = ((i * 37 + k * 9) % 44) - 24, ((i * 23) % 33) - 16
                x, y = S / 2 + a * math.cos(w) - q * math.sin(w), S / 2 + a * math.sin(w) + q * math.cos(w)
                stern(o, int(x), int(y), (i + k) % 3)
            zeile.append(o)
        reihen.append(zeile)
    schreibe('fx-boe', reihen, [f'r{i}' for i in range(8)], 50, [S // 2, S // 2])


def NAH(h):
    c = np.array(F.rgb(h))
    return '%02x%02x%02x' % tuple(int(v) for v in PAL[((F.lab(PAL) - F.lab(c)) ** 2).sum(-1).argmin()])


if __name__ == '__main__':
    for f in (kaetzchen, falterform, fluegel, falter, platzen, glitzer, verwandlung, boe):
        f()
    verwandlung('fx-verwandlung-gross', .9)
