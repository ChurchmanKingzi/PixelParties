# -*- coding: utf-8 -*-
"""MOE Wars: Bilder der Schlussszene.   python3 arcade/moe-wars/tools/finale.py   → sprites/cute-phoenix-gross, mary-alt-flug, mary-koerper, mary-fluegel,
fluch-schaedel, feder, cute-conversion

Quellen (tools/quellen/): Der Riesenphönix ist von PixelLab nach dem Original der Karten „MOE Shield“ und „Phoenix Tackle“ gezeichnet (Form, Farben), Flug und
Zerschellen dort animiert (je Bildpaar drei Zwischenbilder). Die alte Mary: ihre acht Körperansichten in EINEM Auftrag gealtert (pixellab.py, `aendern`), darum
sitzt jedes Pixel wie bei der jungen; Altern, Keuchen und Sturz sind Bewegungen daraus. Ihre Flügel sind die Originalflügel, ergraut mit den Grautönen der Karte
„Forbidden Curse of Aging“. Der Schädel folgt dem kleinen Original derselben Karte, das große Herz ist das Original von „Cute Conversion“.
"""
import json
import os
from collections import Counter

import numpy as np
from PIL import Image

import figuren as F
from figuren import BOSS_L, BOSS_SEITEN, leer, leg, rgb, speichern

B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
GRAU = {'6f1a13': '404040', '73290d': '404040', '59200c': '2c2c2c', 'de503c': '6f6f6f', 'b75630': '6f6f6f', 'fc7e32': '8c8c8c', 'f07828': '8c8c8c', 'fbae3c': 'aaaaaa', 'ffbe50': 'aaaaaa',
        'f5e284': 'd0d0d0', 'ffe67f': 'd0d0d0', 'ffecaa': 'e2e2e2'}


def streifen(name, w, h):
    a = np.array(Image.open(os.path.join(F.HIER, 'quellen', 'pixellab', name + '.png')).convert('RGBA'))
    a[a[..., 3] < 128] = 0
    a[a[..., 3] > 0, 3] = 255
    return [a[:h, k * w:(k + 1) * w].copy() for k in range(a.shape[1] // w)]


def palette(bilder):
    """Auf die Spiel-Palette rasten (Lab-Abstand)."""
    def lab(c):
        c = np.asarray(c, float) / 255
        c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92) @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.9505, 1, 1.089])
        c = np.where(c > .008856, np.cbrt(c), 7.787 * c + 16 / 116)
        return np.stack([116 * c[..., 1] - 16, 500 * (c[..., 0] - c[..., 1]), 200 * (c[..., 1] - c[..., 2])], -1)
    p = np.array([rgb(q['hex'][1:]) for q in json.load(open(os.path.join(F.ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']], np.uint8)
    pl, lager = lab(p), {}
    for a in bilder:
        for y, x in zip(*np.nonzero(a[..., 3])):
            k = tuple(int(v) for v in a[y, x, :3])
            if k not in lager:
                lager[k] = p[((pl - lab(k)) ** 2).sum(-1).argmin()]
            a[y, x, :3] = lager[k]
    return bilder


def putzen(bilder, klein=3):
    return [F.inseln_putzen(b, klein) for b in bilder]


def kleiner(a, w):
    """Auf Breite w verkleinern; jedes Pixel bleibt eine Farbe des Originals (die dem Mittel des Felds nächste)."""
    n = a.shape[0]
    o = leer(w, w)
    for y in range(w):
        for x in range(w):
            f = a[y * n // w:max(y * n // w + 1, (y + 1) * n // w), x * n // w:max(x * n // w + 1, (x + 1) * n // w)].reshape(-1, 4)
            d = f[f[:, 3] > 0]
            if len(d) * 2 >= len(f):
                m = d[:, :3].mean(0)
                o[y, x] = d[((d[:, :3] - m) ** 2).sum(1).argmin()]
    return o


def phoenix():
    """Reihen zu 16 Bildern (Blattbreite bleibt unter 4096): flug0/1 (32 Bilder), schlag0/1 (28, das letzte ist fast leer), wachs (16: aus Marys Händen auf volle Größe)."""
    flug, schlag = palette(streifen('phoenix_flug', 256, 256)), palette(streifen('phoenix_schmettern', 256, 256))
    schlag += [leer(256, 256)] * (32 - len(schlag))
    wachs = []
    for k in range(16):
        w = int(round(256 * (.08 + .92 * (k / 15) ** 1.5) / 2)) * 2
        q = kleiner(flug[(16 + k) % 32], w) if w < 256 else flug[31]
        o = leer(256, 256)
        leg(o, q, (256 - w) // 2, (256 - w) // 2)
        wachs.append(o)
    speichern('cute-phoenix-gross', [('flug0', flug[:16]), ('flug1', flug[16:]), ('schlag0', schlag[:16]), ('schlag1', schlag[16:]), ('wachs', wachs)], 45, {'creature': 'Cute Phoenix'})
    p = os.path.join(F.AUS, 'cute-phoenix-gross.png')      # unter 256 Farben: als Farbtabelle ein Drittel so groß
    a = np.array(Image.open(p).convert('RGBA'))
    farben = np.unique(a[a[..., 3] > 0][:, :3], axis=0)
    nr = np.zeros(1 << 24, np.uint8)
    nr[(farben @ np.array([65536, 256, 1]))] = np.arange(1, len(farben) + 1)
    b = Image.fromarray(np.where(a[..., 3] > 0, nr[a[..., :3] @ np.array([65536, 256, 1])], 0).astype(np.uint8), 'P')
    b.putpalette([0, 0, 0] + farben.flatten().tolist())
    b.save(p, transparency=0, optimize=True)


def grau(fl):
    o = fl.copy()
    for a, b in GRAU.items():
        o[F.farbmaske(fl, [a])] = (*rgb(b), 255)
    rest = (o[..., 3] > 0) & ~F.farbmaske(o, sorted(set(GRAU.values())))
    h = (o[rest][:, :3] @ np.array([.3, .59, .11])).astype(np.uint8)
    o[rest, :3] = h[:, None]
    return o


def mary():
    B = F.BOSS['mary']
    idle, jung, versatz, kx, ky, farben = F.boss_roh('mary', B['blatt'], B['mitte'])
    alt = {}
    for v, a in F.koerper('boss_mary_alt', BOSS_SEITEN).items():
        a[a[..., 3] < 128] = 0
        a[a[..., 3] > 0, 3] = 255
        alt[v] = leer(BOSS_L, BOSS_L)
        leg(alt[v], palette([a])[0], kx, ky)
    # alte Mary in acht Richtungen: im fertigen Blatt jedes Körperpixel durch das der alten ersetzen, alles andere (Flügel) ergraut
    m = json.load(open(os.path.join(F.AUS, 'mary-flug.json'), encoding='utf-8'))
    bl = np.array(Image.open(os.path.join(F.AUS, 'mary-flug.png')).convert('RGBA'))
    fw, fh, n = m['frameWidth'], m['frameHeight'], m['frames']
    x0, y0 = (BOSS_L - fw) // 2, (BOSS_L - fh) // 2
    an = {}
    for r, v in enumerate(('e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne')):
        an[v] = []
        for k in range(n):
            f = leer(BOSS_L, BOSS_L)
            f[y0:y0 + fh, x0:x0 + fw] = bl[r * fh:(r + 1) * fh, k * fw:(k + 1) * fw]
            dx, dy = versatz[k]
            j, a = np.roll(jung[v], (dy, dx), (0, 1)), np.roll(alt[v], (dy, dx), (0, 1))
            leib = (j[..., 3] > 0) & (f[..., 3] > 0) & (np.abs(j[..., :3].astype(int) - f[..., :3]).sum(-1) < 4)
            o = grau(f)
            o[leib] = 0
            unter = a.copy()
            unter[(o[..., 3] > 0) & ~leib] = 0
            leg(o, unter, 0, 0)
            an[v].append(F.inseln_putzen(o, 5))         # die Funken der Idle sind mit der Jugend verschwunden
    F.richtungen('mary-alt-flug', an, m['frameMs'], {'hero': 'Cute Princess Mary'})

    # Flügel allein, von vorn, jung und grau: hinter dem Körper geschlossen, damit auch zusammengesunken nichts durchscheint
    sx = BOSS_L // 2 - 1 - (kx + 31)
    paare = []
    for f, (dx, dy) in zip(idle, versatz):
        fl = np.roll(f, (-dy, -dx), (0, 1))
        fl[jung['s'][..., 3] > 0] = 0
        fl = np.roll(F.inseln_putzen(fl, 12), sx, 1)
        li, re = F.boss_fluegel(fl, np.roll(jung['s'], sx, 1), 1, 1)
        leg(li, re, 0, 0)
        paare.append(np.roll(li, -sx, 1))
    speichern('mary-fluegel', [('jung', paare), ('grau', [grau(p) for p in paare])], m['frameMs'], {'hero': 'Cute Princess Mary'})

    # Körper allein, von vorn: ruhig, keuchend, alternd (64 Bilder in vier Reihen), alt, im Sturz
    def auf(bilder):
        aus = []
        for b in palette(putzen(bilder)):
            o = leer(BOSS_L, BOSS_L)
            leg(o, b, kx, ky)
            aus.append(o)
        return aus
    keucht, stuerzt = auf(streifen('mary_keuchen', 64, 64)), auf(streifen('mary_sturz', 64, 64))
    altert = altern(streifen('mary_altern', 64, 64))
    altert = auf(altert)
    stuerzt = [stuerzt[k] for k in (3, 4, 5, 6, 5, 4)]
    speichern('mary-koerper', [('jung', [jung['s']]), ('keucht', keucht)] + [('altert%d' % r, altert[r * 16:r * 16 + 16]) for r in range(4)] + [('alt', [alt['s']]), ('stuerzt', stuerzt)], 90,
              {'hero': 'Cute Princess Mary', 'keucht': len(keucht), 'stuerzt': len(stuerzt)})


def altern(b):
    """PixelLab springt zwischen Bild 27 und 28 von Gold auf Grau. Davor kriecht das Grau deshalb im Raster vom Scheitel nach unten: Jede Farbe wird zu der, die
    die alte Mary an denselben Stellen trägt."""
    j, a = np.array(Image.open(os.path.join(F.HIER, 'quellen', 'pixellab', 'boss_mary_koerper.png')).convert('RGBA'))[:, :64], streifen('boss_mary_alt_koerper', 64, 64)[0]
    karte = {}
    for teil, z in (('kopf', slice(0, 31)), ('leib', slice(31, 64))):
        zaehl = {}
        for y, x in zip(*np.nonzero((j[z][..., 3] > 0) & (a[z][..., 3] > 0))):
            zaehl.setdefault(tuple(int(v) for v in j[z][y, x, :3]), Counter())[tuple(int(v) for v in a[z][y, x, :3])] += 1
        karte[teil] = {k: v.most_common(1)[0][0] for k, v in zaehl.items()}
    aus = []
    for k, f in enumerate(b):
        o = f.copy()
        if 10 <= k < 28:
            linie = 8 + (k - 10) / 17 * 50
            for y, x in zip(*np.nonzero(f[..., 3])):
                if y + B4[y & 3, x & 3] * .55 < linie:
                    q = karte['kopf' if y < 31 else 'leib']
                    c = f[y, x, :3].astype(int)
                    n = min(q, key=lambda p: sum((p[i] - c[i]) ** 2 for i in range(3)))
                    if not (y < 21 and c[0] > 200 and 90 < c[1] < 215 and c[2] < 110 and abs(x - 32) < 7 and y < 20):      # die Krone bleibt golden
                        o[y, x, :3] = q[n]
        aus.append(o)
    return aus


FEDER = {'K': '404040', 'D': '6f6f6f', 'M': '8c8c8c', 'H': 'aaaaaa', 'W': 'd0d0d0'}
FEDERN = ('''
.......KK
.....KKWK
...KKWHK.
.KKWHMK..
KWHMDK...
KMDKK....
KK.......''', '''
.........
...KKKKK.
.KKWWWWHK
KHHHHMMK.
KDMMDKK..
.KKKK....
.........''', '''
KK.......
KMDKK....
KWHMDK...
.KKWHMK..
...KKWHK.
.....KKWK
.......KK''', '''
.........
.........
KKKKKKKK.
KWHHHMMDK
.KKKKKKK.
.........
.........''')


def kleinkram():
    speichern('feder', [('faellt', palette([F.raster(t, FEDER) for t in FEDERN]))], 120, {'hero': 'Cute Princess Mary'})
    s = streifen('schaedel', 96, 96)
    speichern('fluch-schaedel', [('lacht', palette(putzen(s, 12)))], 90, {'spell': 'Forbidden Curse of Aging'})
    h = np.array(Image.open(os.path.join(F.HIER, 'quellen', 'cute_conversion_L402.png')).convert('RGBA'))
    h[h[..., 3] < 128] = 0
    h[h[..., 3] > 0, 3] = 255
    o = leer(72, 72)
    leg(o, h, 1, 9)
    klein = []
    for w in (14, 26, 40, 56):
        q, r = kleiner(o, w), leer(72, 72)
        leg(r, q, (72 - w) // 2, (72 - w) // 2)
        klein.append(r)
    speichern('cute-conversion', [('waechst', klein + [o])], 60, {'spell': 'Cute Conversion'})


if __name__ == '__main__':
    import sys
    for f in (phoenix, mary, kleinkram):
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]:
            f()
