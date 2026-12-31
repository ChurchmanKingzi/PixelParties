#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Castle of the Light Brigade" backen (public/areas/castle-of-the-light-brigade/*.png).

Aufruf:  python3 scripts/grafik/castle_light_brigade.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/Castle_of_the_Light_Brigade.png) in doppelter Aufloesung, zu den Seiten fortgesetzt: das weisse Schloss von schraeg oben, streng
symmetrisch - hinteres Tor, breite Treppe ueber dem violetten Schieferdach, Zinnenmauer mit Haupttor, gruen-goldene Banner, Laternen, Buchsbaeume, Blumen, Burggraben, Holzbruecke.
Vorlage quellen/castle-of-the-light-brigade/szene.png von PixelLab (Rezept: skulltop_castle.py; Detailgrad: barrel_home.py): Entwurf aus Kartenteilen, Neuzeichnung, dann
Vereinfachung samt Fenstern, Schwan und Seerosen. Alle Bewegungen, Banner und Wimpel entstehen hier.

Ebenen (Komponente `CastleOfTheLightBrigadeOverlay` in public/app-areas.jsx, Kunsthoehe 100):
  szene.png    320x100  Versatzstueck (deckend) ohne Banner, Wimpel und Schwan
  rand.png     196x100  98x100 links und rechts fuer sehr breite Bretter, an der Kante gespiegelt
  wellen.png   320x100 x 4 Bilder untereinander: Wellenstriche im Graben
  blumen.png   320x100 x 4 Bilder untereinander: Blueten nicken im Wind
  laternen.png 320x100 x 3 Bilder untereinander: flackerndes Licht der vier Wandlaternen samt Schein auf der Mauer
  banner.png   13x19 x 6 Bilder nebeneinander; wimpel.png 14x9 x 6 Bilder nebeneinander
  schwan.png   14x12 x 2 Bilder (Kielwelle); falter.png 7x5 x 2; taube.png 9x20 x 4 (mit Schatten); funkel.png 5x5 x 3
"""
import os, sys
import numpy as np
from PIL import Image
from area_palette import BAYER, Mischer, leer, rgb, voll, weiter
import area_palette

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..', 'public', 'areas', 'castle-of-the-light-brigade')
W, H = 320, 100
FARBEN = ['#222222', '#535353', '#7f7f7f', '#a8a8a8', '#b9b9b9', '#d2d2db', '#e6e6e6', '#ffffff', '#808898', '#a5b0c0', '#59606e', '#3e3e51', '#282834',
          '#291f3d', '#7e7d9b', '#8066b2', '#9ba3ca', '#b38ed7', '#ac87de', '#58238c', '#2b457e',
          '#0f2412', '#18300a', '#2f4e1d', '#3a5a25', '#5b9438', '#80bf59', '#1a4128',
          '#1f0f04', '#3a2412', '#5a341a', '#6b4a2a', '#784437', '#9d612f', '#b06746', '#ca874e', '#d1a148', '#886c44',
          '#f8ca21', '#ffe469', '#c79e05', '#e37435', '#9d342f', '#e58092', '#fbe181', '#e73b41', '#14285a', '#02398c', '#0351c9', '#2f539d', '#4e82cb', '#66b6ff', '#89abdc', '#3866f0']
mische = Mischer(FARBEN, 1.0, lambda a: a.mean(-1, keepdims=True) + (a - a.mean(-1, keepdims=True)) * 1.15)

BANNER = [(22, 21), (118, 51), (190, 51), (284, 21)]                              # linke obere Ecke des 13x19-Sprites
WIMPEL = [(62, 0), (252, 0)]                                                     # linke obere Ecke des 14x9-Sprites
SCHWAN = (60, 71)                                                                # linke obere Ecke des 14x12-Sprites in der Vorlage
LATERNEN = [(107, 54, 7, 10), (131, 54, 7, 10), (179, 54, 7, 10), (203, 54, 7, 10)]


def speichern(name, a): return area_palette.speichern(ZIEL, name, a)
def zufall(*k):
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / float(0x1000000)
def rauschen(sx, sy, saat):
    """Weiches Rauschfeld 0..1 mit Zellgroesse sx x sy."""
    yy, xx = np.mgrid[:H, :W]; gx, gy = xx / sx, yy / sy; x0, y0 = gx.astype(int), gy.astype(int); fx, fy = gx - x0, gy - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy); g = np.array([[zufall(x, y, saat) for x in range(W // sx + 3)] for y in range(H // sy + 3)])
    return (g[y0, x0] * (1 - fx) + g[y0, x0 + 1] * fx) * (1 - fy) + (g[y0 + 1, x0] * (1 - fx) + g[y0 + 1, x0 + 1] * fx) * fy
def leiter(farben, t, band=.5):
    """t -> Farbe der Leiter; gerastert wird nur im schmalen Band zwischen zwei Toenen (ruhige Flaechen)."""
    yy, xx = np.mgrid[:H, :W]; i = np.clip(np.floor(t), 0, len(farben) - 1).astype(int)
    hoch = np.clip((t - i - (1 - band) / 2) / band, 0, 1) > BAYER[yy % 4, xx % 4]
    return np.array([rgb(f) for f in farben], 'uint8')[np.clip(i + hoch, 0, len(farben) - 1)]


def szene_bauen(roh):
    a = np.asarray(roh, int); s = mische(roh); r, g, b = a[..., 0], a[..., 1], a[..., 2]; yy, xx = np.mgrid[:H, :W]
    # Schwan, Banner und Wimpel sind eigene Sprites: Untergrund schliessen
    wasser = (b - r > 100) & (b > 150) & (yy > 50); x, y = SCHWAN; wasser[y:y + 12, x:x + 15] = True
    for x, y in BANNER: s[y:y + 18, x:x + 13] = rgb('#ffffff')
    for x, y in WIMPEL: s[y:y + 7, x + 1:x + 14] = s[y:y + 7, x + 15:x + 28]
    # Graben: am Ufer tiefer, sonst eine ruhige Flaeche mit wenigen gerasterten Zungen
    d = np.full((H, W), 9.0); k = ~wasser & (yy < 96)
    for i in range(8):
        n = weiter(k); d[n & ~k] = np.minimum(d[n & ~k], i); k = n
    t = 1.35 - 1.1 * np.exp(-d / 1.9) - .75 * np.clip(rauschen(34, 7, 5) - .55, 0, 1) * 2; s[wasser] = leiter(['#02398c', '#0351c9', '#0351c9'], t)[wasser]
    # Rasen: dunklere Flecken im Raster
    rasen = (s == rgb('#5b9438')).all(-1) & (yy > 42)
    n = sum(np.roll(np.roll(rasen, dy, 0), dx, 1).astype(int) for dy in (-1, 0, 1) for dx in (-1, 0, 1)); rasen &= n >= 7
    for x0 in (132, 172): rasen[68:84, x0:x0 + 17] = False                          # die beiden Buchsbaeume behalten ihr Licht
    t = np.maximum(.63, 1.0 - 1.3 * np.clip(rauschen(15, 8, 9) - .5, 0, 1) * 2); s[rasen] = leiter(['#3a5a25', '#5b9438'], t)[rasen]
    # Mauern: zum Fuss hin und unter den Zinnen ein gerasterter Schatten
    weiss = (s == 255).all(-1); f = np.zeros((H, W))
    for y0, y1, x0, x1 in ((19, 42, 0, 101), (19, 42, 219, W), (52, 72, 100, 220)):
        z = (yy >= y0) & (yy <= y1) & (xx >= x0) & (xx < x1); f[z] = np.maximum(np.clip((yy - (y1 - 7)) / 7, 0, 1), np.clip((y0 + 3 - yy) / 5, 0, 1))[z]
    m = weiss & (f > 0); s[m] = leiter(['#ffffff', '#e6e6e6', '#d2d2db'], f * 1.7, .9)[m]
    return s, wasser


def wellen(wasser):
    blatt = leer(W, H * 4); kern = wasser & np.roll(wasser, 2, 1) & np.roll(wasser, -2, 1)
    for n in range(95):
        x, y, l, p = int(zufall(n, 21) * 312), 54 + int(zufall(n, 22) * 45), 4 + int(zufall(n, 23) * 6), n % 4
        for i in range(4):
            z = (i + p) % 4
            if z == 0: continue
            u0, u1, c = ((x + 2, x + l - 1, '#4e82cb'), (x, x + l, '#66b6ff' if n % 4 == 0 else '#4e82cb'), (x + 2, x + l + 1, '#2f539d'))[z - 1]
            for u in range(u0, u1):
                if 0 <= u < W and y < H and kern[y, u]: blatt[i * H + y, u] = voll(c)
    speichern('wellen.png', blatt)


def blumen(s):
    """Bunte Pixel im Rasen: je Beet (8 px) mit eigener Phase einen Pixel nach rechts."""
    c = s.astype(int); yy, xx = np.mgrid[:H, :W]; bunt = (c.max(-1) - c.min(-1) > 60) & ((c[..., 0] > c[..., 1] + 15) | ((c[..., 0] > 200) & (c[..., 2] < 170)))
    bunt &= (((yy > 42) & (yy < 52)) | ((yy > 72) & ((xx < 131) | (xx > 188)) & (xx > 90) & (xx < 230))) & ~((yy > 42) & (yy < 52) & (xx > 99) & (xx < 220)); blatt = leer(W, H * 4)
    for i in range(1, 4):
        q = blatt[i * H:(i + 1) * H]; an = bunt & (((xx // 8) * 3 + i) % 4 >= 2); q[an] = voll('#5b9438'); r = np.roll(an, 1, 1); q[r] = np.dstack([np.roll(s, 1, 1), np.full((H, W), 255, 'uint8')])[r]
    speichern('blumen.png', blatt)


def laternen(s):
    blatt = leer(W, H * 3); yy, xx = np.mgrid[:H, :W]; weiss = s.min(-1) > 225
    for i in range(3):
        q = blatt[i * H:(i + 1) * H]
        for n, (x, y, w, h) in enumerate(LATERNEN):
            e = np.hypot((xx - x - w / 2 + .5) / 8, (yy - y - 5) / 7); k = (i + n) % 3; an = weiss & (e < 1) & ((1 - e) * (.4, .55, .7)[k] - .06 > BAYER[yy % 4, xx % 4]); q[an] = voll('#fbe181')
            f = np.zeros((H, W), bool); f[y:y + h, x:x + w] = True; c = s.astype(int); glas = f & (c[..., 0] > 190) & (c[..., 2] < 150) & (c[..., 1] > 130)
            q[glas] = voll(('#c79e05', '#f8ca21', '#ffe469')[k])
    speichern('laternen.png', blatt)


def banner():
    """Langes Banner: Goldstange, gruenes Tuch mit Falten, goldene Borte und Raute; sechs Bilder, die Welle laeuft nach unten."""
    n = 6; blatt = leer(13 * n, 19); G = ['#2f4e1d', '#3a5a25', '#5b9438', '#80bf59']
    for i in range(n):
        q = blatt[:, i * 13:(i + 1) * 13]
        for y in range(1, 18):
            amp = min(1.0, y / 14); dx = int(round(np.sin((y / 17 * .8 - i / n) * 2 * np.pi) * amp * .9)); rand = max(0, y - 13)
            for x in range(9):
                if x < rand or x > 8 - rand: continue
                licht = 2.35 - x * .16 + np.sin((x / 8 * .9 + y / 30 - i / n) * 2 * np.pi) * .45
                c = G[int(np.clip(np.floor(licht + BAYER[y % 4, x % 4] - .15), 0, 3))]
                if x in (rand, 8 - rand) or y == 17: c = '#f8ca21' if x <= 4 else '#c79e05'
                r = abs(x - 4) + abs(y - 8)
                if r <= 2 and not (x in (0, 8)): c = '#ffe469' if r == 0 or (x < 4 and y <= 8) else '#f8ca21' if x <= 4 else '#c79e05'
                q[y, x + 2 + dx] = voll(c)
        for x in range(1, 12): q[0, x] = voll('#ffe469' if x < 5 else '#c79e05'); q[1, x] = voll('#c79e05' if x < 8 else '#8b5b04')
    speichern('banner.png', blatt)


def wimpel():
    n = 6; blatt = leer(14 * n, 9)
    for i in range(n):
        q = blatt[:, i * 14:(i + 1) * 14]
        for y in range(0, 7): q[y, 0] = voll('#f8ca21' if y < 3 else '#c79e05')
        for x in range(1, 13):
            w = (x / 13 - i / n) * 2 * np.pi; dy = np.sin(w) * min(1, x / 6) * .9; halb = 3.1 * (1 - x / 14.5)
            for y in range(9):
                v = y - 3.2 - dy
                if abs(v) > halb: continue
                licht = 1.75 - v / 3 + np.cos(w) * .6
                q[y, x] = voll(['#2f4e1d', '#3a5a25', '#5b9438', '#80bf59'][int(np.clip(np.floor(licht + BAYER[y % 4, x % 4] - .4), 0, 3))])
    speichern('wimpel.png', blatt)


def schwan(roh):
    x, y = SCHWAN; a = np.asarray(roh, int)[y:y + 12, x:x + 14]; p = mische(roh)[y:y + 12, x:x + 14]; tier = ~((a[..., 2] - a[..., 0] > 60)); blatt = leer(28, 12)
    dunkel = a.sum(-1) < 330; dunkel[4] = False; tier &= ~dunkel | (a[..., 0] - a[..., 2] > 60)              # Mischpixel am Rand weg, das Auge (Zeile 4) bleibt
    # Kontur, damit er sich vom Wasser abhebt, und ein gerasterter Schatten am Bauch
    for i in range(2):
        q = blatt[:, i * 14:(i + 1) * 14]; q[tier] = np.dstack([p, np.full((12, 14), 255, 'uint8')])[tier]; ys = np.where(tier.any(1))[0][-1]
        for u in np.where(tier[ys - 1])[0]:
            if (u + i) % 2 == 0 and ys + 1 < 12: q[ys + 1, u] = voll('#4e82cb')
        for u in range(0 + i, 4 - i):
            if ys < 12 and not tier[ys, u]: q[ys, u] = voll('#89abdc')
    speichern('schwan.png', blatt)


def kleinteile():
    a = leer(14, 5); B = [['cc...cc', 'cwc.cwc', '.cwkwc.', '.cckcc.', '..c.c..'], ['..c.c..', '..ckc..', '..wkw..', '..ckc..', '...k...']]; C = {'c': '#ffe469', 'w': '#ffffff', 'k': '#5a341a'}
    for i, z in enumerate(B):
        for y, r in enumerate(z):
            for x, c in enumerate(r):
                if c != '.': a[y, i * 7 + x] = voll(C[c])
    speichern('falter.png', a)
    B = [['..w......', '..wg.....', '...wwg...', 'gwwwwwwo.', '...ggg...', '..gg.....', '..g......'], ['.........', '.wwg.....', '...wwg...', 'gwwwwwwo.', '...ggg...', '.ggg.....', '.........'],
         ['.........', '.........', '.wwwgg...', 'gwwwwwwo.', '.ggggg...', '.........', '.........'], ['.........', '.wwg.....', '...wwg...', 'gwwwwwwo.', '...ggg...', '.ggg.....', '.........']]
    C = {'w': '#ffffff', 'g': '#808898', 'o': '#e37435'}; a = leer(36, 20)
    for i, z in enumerate(B):
        for y, r in enumerate(z):
            for x, c in enumerate(r):
                if c == '.': continue
                a[y, i * 9 + x] = voll(C[c])
                if (x + y) % 2 == 0: a[y + 13, i * 9 + x] = voll('#3e3e51')
    speichern('taube.png', a)
    a = leer(15, 5); w, h, d = voll('#ffffff'), voll('#fbe181'), voll('#89abdc'); a[2, 2] = w
    for e in (-1, 1): a[2 + e, 7] = a[2, 7 + e] = w; a[2 + 2 * e, 7] = a[2, 7 + 2 * e] = h; a[2 + e, 12 + e] = a[2 + e, 12 - e] = h; a[2 + e, 12] = a[2, 12 + e] = d
    a[2, 7] = w; a[2, 12] = w; speichern('funkel.png', a)


def main():
    roh = Image.open(os.path.join(HIER, 'quellen', 'castle-of-the-light-brigade', 'szene.png')).convert('RGB')
    s, wasser = szene_bauen(roh); speichern('szene.png', s); speichern('rand.png', np.hstack([s[:, :98][:, ::-1], s[:, -98:][:, ::-1]]))
    wellen(wasser); blumen(s); laternen(s); banner(); wimpel(); schwan(roh); kleinteile()
    if len(sys.argv) > 1: vorschau(sys.argv[1])


def vorschau(ordner):
    os.makedirs(ordner, exist_ok=True); L = lambda n: Image.open(os.path.join(ZIEL, n)).convert('RGBA')
    for i in range(3):
        k = L('szene.png')
        def leg(b, x, y): k.paste(b, (x, y), b)
        for n in ('wellen', 'blumen', 'laternen'): leg(L(n + '.png').crop((0, i * H, W, i * H + H)), 0, 0)
        for j, (x, y) in enumerate(BANNER): f = (i * 2 + j) % 6; leg(L('banner.png').crop((f * 13, 0, f * 13 + 13, 19)), x, y)
        for j, (x, y) in enumerate(WIMPEL): f = (i * 2 + j * 3) % 6; leg(L('wimpel.png').crop((f * 14, 0, f * 14 + 14, 9)), x, y)
        leg(L('schwan.png').crop((i % 2 * 14, 0, i % 2 * 14 + 14, 12)), *SCHWAN); leg(L('taube.png').crop((i * 9, 0, i * 9 + 9, 20)), 150, 4); leg(L('falter.png').crop((0, 0, 7, 5)), 118, 78)
        k.resize((1920, 600), 0).save(os.path.join(ordner, 'bild%d.png' % i))


if __name__ == '__main__':
    main()
