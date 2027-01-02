# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Setts Skelette backen (sprites/archer-*, knight-*, bard-*), im selben Format wie die Kämpfer (figuren.py), Zellen 96 × 96, Bodenpunkt [48, 70]. Ihre Werte und ihr Verhalten: js/skelette.js.

Vorlagen (quellen/sett/, Sheets des Spielgestalters aus einem alten Projekt): archer-geht, archer-schiesst, knight, bard. Von vorn, von der Seite und von hinten sind es seine Bilder; nur die Schrägen sind von
PixelLab dazu gedreht (skelette-schraeg.png, Rezept in pixellab.py). Die roten Handschuhe des Archers sind grün wie auf seiner Karte. Der Bard ist seine Idle aus Pixel Parties; sein Solo spielt er mit den Bildern des Sheets.
DEATH KNIGHT: In seinen Angriffsbildern ist die Klinge abgeschnitten. Darum ist sie eine eigene Ebene (`KLINGE`): Form und Farben aus der Rückansicht im Gehen, wo sie ganz zu sehen ist; Körper ohne Klinge, und sie
schwingt in einem Bogen um die Faust.

Aufruf: python3 arcade/the-pixel-cup/tools/skelette.py
"""
import json
import math
import os

import numpy as np
from PIL import Image

from figuren import farben, figurentreu
from sett_vorlagen import Q, frei, zelle

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL, DATEN = os.path.join(HIER, '..', 'sprites'), os.path.join(HIER, '..', '..', '..', 'data', 'creature-animations')
Z, FUSS = 96, (48, 70)
REIHEN = [('w', 1), ('sw', 1), ('s', 0), ('sw', 0), ('w', 0), ('nw', 0), ('n', 0), ('nw', 1)]
ZIELT = {'s': 90, 'sw': 138, 'w': 180, 'nw': 222, 'n': 270}      # Schlagrichtung auf dem Schirm in Grad, im Uhrzeigersinn
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def gruen(a):
    """Rote Handschuhe → grüne."""
    o, p = a.copy(), a[..., :3].astype(int)
    m = (a[..., 3] > 0) & (p[..., 0] > p[..., 1] * 1.35) & (np.abs(p[..., 1] - p[..., 2]) < 30) & (p[..., 0] > 90)
    for y, x in zip(*np.nonzero(m)):
        o[y, x, :3] = rgb('003100') if p[y, x, 0] < 120 else rgb('005200') if p[y, x, 0] < 180 else rgb('087b10')
    return o


def gross(a):
    """Zelle 64 × 64 (Füße [32, 46]) → 96 × 96."""
    o = np.zeros((Z, Z, 4), np.uint8)
    o[FUSS[1] - 46:FUSS[1] + 18, 16:80] = a
    return o


_sheet = {n: frei(n) for n in ('archer-geht', 'archer-schiesst', 'knight', 'bard')}
_schraeg = np.array(Image.open(os.path.join(Q, 'skelette-schraeg.png')).convert('RGBA'))
schraeg = lambda i: gross(_schraeg[:, i * 64:i * 64 + 64])
REIHE = {'n': 0, 's': 2, 'w': 3}


def aus(name, hoch, r, x0, x1, mitte):
    a = zelle(_sheet[name], r, hoch, x0, x1, mitte, Z, FUSS)
    return gruen(a) if name.startswith('archer') else a


def schritte(wer, s):
    """Vier Bilder eines Schritts, Bild 1 ist die Grundhaltung."""
    if s in ('sw', 'nw'):
        from PIL import Image as I
        a = np.array(I.open(os.path.join(HIER, 'quellen', 'pixellab', f'sk_{wer}_lauf_{s}_1.png')).convert('RGBA'))
        farben = np.unique(np.concatenate([b[b[..., 3] > 0][:, :3] for b in (gruen(_sheet['archer-geht']), gruen(_sheet['archer-schiesst']))] if wer == 'archer' else [_sheet['knight'][_sheet['knight'][..., 3] > 0][:, :3]]), axis=0).astype(int)
        l = []
        for k in (2, 0, 7, 0):
            b = a[:, k * 64:k * 64 + 64].copy()
            d = ((b[..., None, :3].astype(int) - farben) ** 2).sum(-1).argmin(-1)
            b[..., :3], b[..., 3] = farben[d], np.where(b[..., 3] > 120, 255, 0)
            b[b[..., 3] == 0] = 0
            l.append(gross(b))
        return l
    r = REIHE[s]
    if wer == 'archer':
        l = [aus('archer-geht', 32, r, x, min(x + 24, 73), x + m) for x, m in zip((0, 24, 49), {'n': (11, 12, 12), 's': (11, 12, 12), 'w': (10, 11, 11)}[s])]
    else:
        l = [aus('knight', 32, r, x, x + 22, x + m) for x, m in zip((1, 26, 51), {'n': (11, 11, 11), 's': (11, 11, 11), 'w': (11, 10, 10)}[s])]
    return [l[0], l[1], l[2], l[1]]


# ---- Die Klinge ---------------------------------------------------------------------------------------------------------------------------------------------
KFARBE = {'k': '000000', 'n': '090614', 'N': '130d2a', 'd': '16440d', 'g': '277817', 'G': '2d8b1a', 'e': '242723', 'E': '323531', 'H': '3d423c'}
KLINGE = ['......k......', '.....knk.....', '....knknk....', '...knkdknk...', '..kNkdGdkNk..'] + ['..kNkdGdkNk..'] * 5 + ['..kNkgGgkNk..'] * 10 + ['kkkkkkkkkkkkk', 'kEEHHEEEHHEEk', 'keeEEeeeEEeek', 'kkkkkkkkkkkkk', '.....kEk.....', '.....kek.....', '.....kEk.....', '.....kek.....', '.....kkk.....']
GRIFF = 26                                             # in dieser Zeile hält er sie


def _epx(a):
    """Scale2x: verdoppelt Pixelgrafik, ohne zu verwischen."""
    p = np.pad(a, ((1, 1), (1, 1), (0, 0)))
    c, o, u, l, r = p[1:-1, 1:-1], p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    g = lambda x, y: (x == y).all(-1)[..., None]
    b = np.zeros((a.shape[0] * 2, a.shape[1] * 2, 4), np.uint8)
    b[::2, ::2] = np.where(g(l, o) & ~g(l, u) & ~g(o, r), o, c)
    b[::2, 1::2] = np.where(g(o, r) & ~g(o, l) & ~g(r, u), r, c)
    b[1::2, ::2] = np.where(g(u, l) & ~g(u, r) & ~g(l, o), l, c)
    b[1::2, 1::2] = np.where(g(r, u) & ~g(r, o) & ~g(u, l), u, c)
    return b


_klinge = np.zeros((len(KLINGE), 13, 4), np.uint8)
for _y, _z in enumerate(KLINGE):
    for _x, _c in enumerate(_z):
        if _c != '.':
            _klinge[_y, _x] = (*rgb(KFARBE[_c]), 255)
_fein = _epx(_epx(_epx(_klinge)))


def klinge(bild, hand, winkel, hinten, kurz=1.0):
    """Die Klinge in `bild` malen: Griff in der Hand, Spitze in Richtung winkel (Grad auf dem Schirm), hinten = hinter dem Körper. kurz < 1: verkürzt, weil sie auf den Betrachter zu oder von ihm weg zeigt."""
    w, o = math.radians(winkel), bild.copy()
    yy, xx = np.mgrid[:Z, :Z]
    dx, dy = xx - hand[0], yy - hand[1]
    laengs, quer = (dx * math.cos(w) + dy * math.sin(w)) / kurz, -dx * math.sin(w) + dy * math.cos(w)
    y, x = np.round((GRIFF - laengs + .5) * 8).astype(int), np.round((6 + quer + .5) * 8).astype(int)
    drin = (y >= 0) & (y < _fein.shape[0]) & (x >= 0) & (x < _fein.shape[1])
    t = np.zeros_like(bild)
    t[drin] = _fein[y[drin], x[drin]]
    m = (t[..., 3] > 0) & ((bild[..., 3] == 0) if hinten else True)
    o[m] = t[m]
    return o


B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])


def spur(bild, hand, von, bis, hinten, um=1, r0=9, r1=27):
    """Der Schweif des Hiebs: ein gerasterter Halbmond von `von` nach `bis` (Grad), vorn hell, hinten verlaufend."""
    yy, xx = np.mgrid[:Z, :Z]
    dx, dy = xx - hand[0], (yy - hand[1]) / .86
    r, w = np.hypot(dx, dy), np.degrees(np.arctan2(dy, dx))
    p = (((w - von) * um) % 360) / (((bis - von) * um) % 360)
    innen = r0 + (r1 - r0) * .55 * (1 - p)
    dicht = B4[yy % 4, xx % 4] < 2 + 14 * p ** 1.3
    m = (p <= 1) & (r <= r1) & (r >= innen) & dicht & ((bild[..., 3] == 0) if hinten else True)
    o = bild.copy()
    f = np.where((r > r1 - 2)[..., None], rgb('b3f9b8'), np.where((r > r1 - 6)[..., None], rgb('3ddc57'), rgb('167927')))
    o[m, :3], o[m, 3] = f[m], 255
    return o


def ohne_klinge(s):
    """Der Körper aus seinen Angriffsbildern, der abgeschnittene Rest der Klinge entfernt."""
    if s in ('sw', 'nw'):
        return schraeg(8 if s == 'sw' else 9)
    a = aus('knight', 32, REIHE[s], *{'s': (76, 98, 87), 'w': (73, 94, 84), 'n': (73, 97, 86)}[s])
    y, x = np.mgrid[:Z, :Z]
    y, x = y - FUSS[1] + 46, x - 16
    if s == 's':
        a[(y >= 40) & (x >= 36)] = 0
    if s == 'w':
        a[((y >= 34) & (x <= 28)) | (x <= 24)] = 0
    if s == 'n':                                       # die Klinge verdeckt das linke Horn: aus dem rechten spiegeln
        m = (y <= 33) & (x < 32)
        a[m] = a[:, ::-1][m]                            # Mitte der Zelle = Mitte des Helms
        a[(y <= 33) & (x < 22)] = 0
    return a


FAUST = {'s': (38, 38), 'sw': (22, 37), 'w': (27, 38), 'nw': (24, 36), 'n': (23, 36)}      # wo er sie hält (in der 64er-Zelle)


def hieb(s, holt):
    """Sechs Bilder: ausholen (zwei), durchziehen (zwei, mit Schweif), ausschwingen. holt = so weit holt er aus (Grad vor der Schlagrichtung)."""
    k, z = ohne_klinge(s), ZIELT[s]
    hx, hy = FAUST[s][0] + 16, FAUST[s][1] + FUSS[1] - 46
    zx, zy = math.cos(math.radians(z)), math.sin(math.radians(z))
    vor = lambda a, n: np.roll(a, (round(zy * n * .6), round(zx * n)), (0, 1))
    fern = s in ('n', 'nw')
    um = 1 if s in ('s', 'n') else -1                  # von vorn und hinten ein Schwung quer, sonst von oben herab
    l = []
    for i, (dreh, schub, von) in enumerate([(-holt * .8, -1, None), (-holt, -2, None), (-25, 2, -holt), (38, 3, -60), (52, 2, None), (52, 0, None)]):
        b = vor(k, schub)
        h = (hx + round(zx * schub) + round(zx * 3) * (i in (2, 3)), hy + round(zy * schub * .6) + round(zy * 2) * (i in (2, 3)))
        w = z + dreh * um
        hinten = fern or (i < 2 and math.sin(math.radians(w)) < -.2)
        if von is not None:
            b = spur(b, h, *((z + von, w) if um > 0 else (z - von, w)), fern, um)
        l.append(klinge(b, h, w, hinten, 1 if abs(math.cos(math.radians(w))) > .5 else .9))
    return l


# ---- Zustände, die alle brauchen ------------------------------------------------------------------------------------------------------------------------------
def neige(a, n):
    """Oberkörper um n Pixel zur Seite."""
    o = a.copy()
    for y in range(Z):
        v = round(n * max(0, FUSS[1] - y) / 26)
        o[y] = np.roll(a[y], v, 0)
    return o


def liegt(a):
    """Auf dem Rücken durch die Luft: um 90° gedreht, die Füße voran."""
    o, b = np.zeros_like(a), np.rot90(a, -1)
    ys, xs = np.nonzero(b[..., 3])
    y0, x0 = ys.max() + 1 - FUSS[1] + 4, (xs.min() + xs.max()) // 2 - FUSS[0]
    return np.roll(b, (-y0, -x0), (0, 1))


def schreibe(wer, bew, zeilen, dauer, teile, schlag=None, reihen=None, **mehr):
    """zeilen: {Ansicht: [Bilder]} oder Liste (nur eine Reihe, von vorn)."""
    if isinstance(zeilen, dict):
        L, reihen = [[b[:, ::-1] if sp else b for b in zeilen[s]] for s, sp in REIHEN], [f'r{i}' for i in range(8)]
    else:
        L, reihen = [zeilen], ['r2']
    blatt = np.concatenate([np.concatenate(l, 1) for l in L], 0)
    n = blatt.shape[1] // Z
    assert n == len(dauer) == sum(k for _, k in teile.values()), (wer, bew, n)
    if wer == 'archer':                                # die umgefärbten Handschuhe in den Grüntönen seiner Idle (Figuren-Palette; der grüne Hieb des Death Knights ist ein Effekt)
        blatt = figurentreu(blatt, wer, farben(frei('archer-geht'), frei('archer-schiesst'), np.array(Image.open(os.path.join(DATEN, 'skeleton-archer.png')).convert('RGBA'))))
    Image.fromarray(blatt).save(os.path.join(ZIEL, f'{wer}-{bew}.png'), optimize=True)
    m = {'sheet': f'{wer}-{bew}.png', 'frameWidth': Z, 'frameHeight': Z, 'frames': n, 'frameMs': dauer[0], 'loop': 'schleife' in teile, 'layout': 'horizontal', 'reihen': reihen, 'richtungen': len(reihen), 'fuss': list(FUSS),
         'dauer': dauer, 'teile': teile, 'marken': {} if schlag is None else {'schlag': schlag}, **mehr}
    with open(os.path.join(ZIEL, f'{wer}-{bew}.json'), 'w', encoding='utf-8') as f:
        json.dump(m, f, ensure_ascii=False, separators=(',', ':'))


def gemeinsam(wer, ruhe):
    """ruhe: {Ansicht: Bild} oder ein einzelnes Bild."""
    jede = (lambda f: {s: f(a, -1 if s in ('s', 'sw', 'w', 'nw') else 1) for s, a in ruhe.items()}) if isinstance(ruhe, dict) else (lambda f: f(ruhe, -1))
    schreibe(wer, 'treffer', jede(lambda a, v: [neige(a, -v * 2), neige(a, -v * 4), neige(a, -v * 3), neige(a, -v)]), [40, 90, 90, 80], {'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 1]})
    schreibe(wer, 'schleudern', jede(lambda a, v: [neige(a, 7), liegt(a), np.roll(liegt(a), -1, 0), liegt(a), neige(a, 5), a]), [50, 90, 90, 90, 90, 70], {'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 3]})
    schreibe(wer, 'wackeln', jede(lambda a, v: [neige(a, 2), a, neige(a, -2), a]), [90] * 4, {'schleife': [0, 4]})


def mache():
    S = ('s', 'sw', 'w', 'nw', 'n')
    for wer in ('archer', 'knight'):
        geht = {s: schritte(wer, s) for s in S}
        ruhe = {s: geht[s][1] for s in S}
        wippe = lambda a: np.concatenate([np.zeros((1, Z, 4), np.uint8), a[:58], a[59:]], 0)
        schreibe(wer, 'idle', {s: [ruhe[s], ruhe[s], wippe(ruhe[s]), wippe(ruhe[s])] for s in S}, [220] * 4, {'schleife': [0, 4]})
        schreibe(wer, 'lauf', {s: [ruhe[s]] + geht[s] for s in S}, [60] + [150] * 4, {'an': [0, 1], 'schleife': [1, 4]})
        gemeinsam(wer, ruhe)
        if wer == 'knight':
            schreibe(wer, 'd', {s: hieb(s, 120) for s in S}, [90, 130, 60, 90, 110, 90], {'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, 2)
            schreibe(wer, 's', {s: hieb(s, 165) for s in S}, [90, 300, 60, 110, 130, 90], {'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, 2)
            continue
        r = lambda a, b: {**{s: aus('archer-schiesst', 33, REIHE[s], *q) for s, q in a.items()}, 'sw': schraeg(b), 'nw': schraeg(b + 1)}
        schuss = r({'s': (75, 91, 83), 'w': (71, 93, 85), 'n': (74, 91, 83)}, 2)
        spann = r({'s': (148, 163, 155), 'w': (145, 165, 157), 'n': (147, 166, 155)}, 4)
        dolch = r({'s': (219, 240, 230), 'w': (217, 237, 228), 'n': (219, 239, 229)}, 6)
        for bew in ('w', 's'):                         # Schuss und Pfeilhagel: derselbe Griff zum Bogen, nur verschieden lang
            schreibe(wer, bew, {s: [spann[s], schuss[s], spann[s], spann[s], ruhe[s]] for s in S}, [120, 300, 90, 140, 80], {'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 1]}, 2)
        schub = lambda a, s, n: np.roll(a, (round(math.sin(math.radians(ZIELT[s])) * n * .6), round(math.cos(math.radians(ZIELT[s])) * n)), (0, 1))
        schreibe(wer, 'd', {s: [schub(ruhe[s], s, -1), schub(ruhe[s], s, -3), schub(dolch[s], s, 4), schub(dolch[s], s, 3), ruhe[s]] for s in S}, [80, 120, 60, 120, 80], {'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 1]}, 2)
    b = np.array(Image.open(os.path.join(DATEN, 'skeleton-bard.png')).convert('RGBA'))
    unten, idle = np.nonzero(b[:, 12:28, 3].any(1))[0].max() + 1, []
    for k in range(48):
        a = np.zeros((Z, Z, 4), np.uint8)
        a[FUSS[1] - unten:FUSS[1] - unten + 35, FUSS[0] - 18:FUSS[0] + 19] = b[:, k * 37:k * 37 + 37]
        idle.append(a)
    schreibe('bard', 'idle', idle, [65] * 48, {'schleife': [0, 48]})
    spielt = [zelle(_sheet['bard'], r, 32, x, min(x + 23, 75), x + 11, Z, FUSS) for r in (4, 5, 6) for x in (2, 26, 50)]
    solo = [np.roll(a, -[0, 3, 5, 5, 3, 0, 0, 2, 0][i], 0) for i, a in enumerate(spielt)]      # er springt dabei
    schreibe('bard', 's', [spielt[0]] + solo + [spielt[0]], [60] + [70] * 9 + [60], {'an': [0, 1], 'schleife': [1, 9], 'aus': [10, 1]}, 1)
    gemeinsam('bard', spielt[0])


if __name__ == '__main__':
    mache()
