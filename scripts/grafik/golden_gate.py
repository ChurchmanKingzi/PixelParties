#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „The Golden Gate" backen (public/areas/golden-gate/*.png).

Aufruf:  python3 scripts/grafik/golden_gate.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/The_Golden_Gate.png) in doppelter Aufloesung, zu den Seiten fortgesetzt: das offene goldene Tor von vorn - Rundbogen mit Goldrand,
Waende mit schraegen Lichtstreifen, zwei maechtige Saeulen, goldene Ziegelmauer, Gras am Fuss, Erdweg durch das ganze Tor - und davor, von HINTEN gesehen und vom Bildrand
angeschnitten, Sas'Za, the Snaka Adventurer (blaues Haar mit zwei Spitzen, grau-gruenes Oberteil; mit ihrem Hero-Sprite abgeglichen).
Architektur, Weg und Gras zeichnet das Skript nach den Massen der Karte; Sas'Za kommt aus quellen/golden-gate/sasza.png (PixelLab, Rezept: skulltop_castle.py; Detailgrad: barrel_home.py)
und wird hier in Palettenfarben gesetzt und schattiert.

Ebenen (Komponente `GoldenGateOverlay` in public/app-areas.jsx, Kunsthoehe 100):
  szene.png    320x100  Versatzstueck (deckend, mit Sas'Za in Ruhe)
  rand.png     196x100  98x100 links und rechts fuer sehr breite Bretter, an der Kante gespiegelt
  sasza.png    44x40 x 4 Bilder nebeneinander (deckend, ab [SAS]): Atem und Haarspitzen
  glanz.png    128x88 x 16 Bilder untereinander: Lichtstreif laeuft ueber Tor und Saeulen (ab x 96; letztes Bild leer)
  gras.png     320x14 x 3 Bilder untereinander (Halme, ab y 86)
  funkel.png   9x9 x 4 Bilder nebeneinander
"""
import os, sys
import numpy as np
from PIL import Image
from area_palette import BAYER, leer, rgb, voll, weiter
import area_palette

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..', 'public', 'areas', 'golden-gate')
W, H = 320, 100
SAS = (138, 60, 44, 40)
FUSS = 88                                                                        # Unterkante der Mauer
SAEULEN = (18, 96, 202, 280)                                                     # linke Kanten, 22 breit
yy, xx = np.mgrid[:H, :W]; B4 = BAYER[yy % 4, xx % 4]


def speichern(name, a): return area_palette.speichern(ZIEL, name, a)
def zufall(*k):
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / float(0x1000000)
def leiter(farben, t, b=None):
    """Feld t (0 .. len-1) im Bayer-Raster auf die Farbleiter setzen."""
    b = B4 if b is None else b; return np.array([rgb(f) for f in farben], 'uint8')[np.clip(np.floor(t + b), 0, len(farben) - 1).astype(int)]
def rauschen(gx, gy, *k):
    """Weiches Wertrauschen 0..1, Zellen gx x gy."""
    ix, iy = xx // gx, yy // gy; fx, fy = (xx % gx) / gx, (yy % gy) / gy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    G = np.array([[zufall(i, j, *k) for i in range(W // gx + 2)] for j in range(H // gy + 2)])
    return (G[iy, ix] * (1 - fx) + G[iy, ix + 1] * fx) * (1 - fy) + (G[iy + 1, ix] * (1 - fx) + G[iy + 1, ix + 1] * fx) * fy


D = np.abs(xx - 159.5)                                                            # Abstand zur Tormitte
def bogen(auf):
    """Halbe Breite der Toroeffnung je Zeile, um `auf` Pixel erweitert."""
    y = yy + 0.0; r = np.where(y < 32, 22.5 * np.sqrt(np.clip(1 - ((32 - y) / (25 + auf)) ** 2, 0, 1)), 22.5 + (y - 32) * .13); return np.where((y < 32) & (32 - y >= 25 + auf), -1, r + auf * np.where(y < 32, np.sqrt(np.clip(1 - ((32 - y) / (25 + auf)) ** 2, 0, 1)), 1))


def architektur():
    s = np.zeros((H, W, 3), 'uint8')
    # Ziegelmauer: hell am Tor, zu den Seiten dunkler (wie am Kartenrand)
    r = (yy + 5) // 14; v = (yy + 5) % 14; u = (xx + (r % 2) * 11 + 3) % 22; fern = np.clip((D - 70) / 95, 0, 1)
    # je Stein eine ruhige Flaeche, Lichtkante oben, gerasterter Schatten unten und rechts
    G = ['#7d3911', '#be680e', '#e37435', '#f29a3e', '#fbc86a']; mitte = np.abs((xx - u + 11) - 159.5); q = (xx + (r % 2) * 11 + 3) // 22
    zuf = np.array([[zufall(a, b, 21) for a in range(18)] for b in range(9)])[r, q]; stein = np.where(np.clip((mitte - 70) / 85, 0, 1) * 1.15 + zuf * .5 > .85, 2, 3)
    t = stein + np.where(v < 3, .97, 0) - np.where((v == 11) | (u == 19), .5, 0) - np.where((v > 11) | (u > 19), .97, 0); s[:] = leiter(G, t + .001); fuge = (v == 0) | (u == 0); s[fuge] = leiter(['#5a341a', '#7d3911', '#bd440f'], 1.75 - fern * 1.3)[fuge]
    # Torwand zwischen den grossen Saeulen: schraege Lichtstreifen
    tor = (xx >= 118) & (xx < 202) & (yy < FUSS); p = ((xx - yy * 1.5) % 14) / 14; t = 1.5 + 1.75 * np.cos(p * 2 * np.pi); s[tor] = leiter(['#ee6428', '#f29a3e', '#f8ca21', '#fad54a', '#fff196'], np.clip(t + .3, 0, 4))[tor]
    # Schatten der Saeulen nach rechts, dunkler Mauerfuss
    for x0 in SAEULEN:
        m = (yy < FUSS) & (xx >= x0 + 22) & (xx < x0 + 28) & (np.clip(.95 - (xx - x0 - 22) / 6, 0, 1) > B4); ziel = np.where(tor[..., None], rgb('#ee6428'), rgb('#9d612f')); s[m] = ziel[m]
    m = (yy >= FUSS - 5) & (yy < FUSS) & ((yy - FUSS + 5) / 6 > B4); s[m] = np.where(tor[..., None], rgb('#e37435'), rgb('#7d3911'))[m]
    return s


def weg(s):
    offen = (D < bogen(0)) | ((yy >= FUSS) & (D < 30 + (yy - FUSS) * .5)); rand = (yy < FUSS) & (D < bogen(4)) & ~offen
    e = bogen(4) - D; t = np.where(xx < 160, 3.4, 2.4) - np.abs(e - 2.2) * .7                                    # Goldrand: runder Wulst, links heller
    s[rand] = leiter(['#e37435', '#f29a3e', '#fad54a', '#fff196'], t)[rand]
    i = offen & (yy < FUSS); aussen = (yy < FUSS) & (D < bogen(5)) & ~offen & ~rand; s[aussen] = rgb('#b62600'); s[(yy < FUSS) & (D < bogen(4)) & ~(D < bogen(3)) & ~offen & (e < .9)] = rgb('#cc2b00')
    # Erdweg: drei ruhige Toene, grosse weiche Flecken; Schatten unter dem Bogen und an den Raendern
    k = np.clip((bogen(0) - D) / 7, 0, 1); oben = np.clip((yy - 6) / 16, 0, 1)
    t = 1.65 + (rauschen(15, 7, 5) - .5) * 1.7 - (1 - k) * 1.1 * (yy < FUSS) - (1 - oben) * .9
    s[offen] = leiter(['#68332a', '#784437', '#8e503a', '#9d612f', '#b06746'], np.clip(t + .25, 0, 3.4))[offen]
    innen = i & ~(D < bogen(-1)); s[innen] = rgb('#7a1900')
    return offen


def wiese(s, offen):
    g = (yy >= FUSS) & ~offen; saum = offen & (yy > 58) & (D > bogen(0) - 1 - 4.5 * rauschen(7, 5, 9) * np.clip((yy - 56) / 26, 0, 1)); g |= saum & (yy < FUSS)
    t = 1.3 + (rauschen(9, 4, 12) - .5) * 1.6 - np.clip((FUSS + 3 - yy) / 4, 0, 1) * .9 * (yy >= FUSS); s[g] = leiter(['#18300a', '#2f4e1d', '#3a5a25', '#5b9438'], np.clip(t, 0, 2.6))[g]
    return g


def saeule(s, x0):
    fern = .9 if x0 in (18, 280) else 0
    T = [0, 1.2, 2, 3, 3.9, 3.9, 3, 2.2, 1.2, 1, 2, 2.8, 3.1, 2.4, 1.4, .8, 1.5, 2, 1.6, .9, .4, 0]              # Schaft: drei Kannelueren, Licht von links
    G = ['#cc2b00', '#ee6428', '#f29a3e', '#fad54a', '#fff196']
    for x in range(22):
        for y in range(FUSS + 7):
            if x in (0, 21): f = '#b62600'
            else: f = G[int(np.clip(np.floor(T[x] - fern * .8 + BAYER[y % 4, (x0 + x) % 4]), 0, 4))]
            s[y, x0 + x] = rgb(f)
    for y in range(FUSS + 2, H):                                                 # Fuss: zwei runde Wuelste, darunter Platte
        d = y - FUSS - 2; w = (3, 5, 6, 6, 5, 8, 9, 9, 9, 8)[d]
        for x in range(-w, 22 + w):
            if not 0 <= x0 + x < W: continue
            q = (x + w + .5) / (22 + 2 * w); t = 3.4 - abs(q - .3) * 4.2 - (0, 0, .5, 1.1, 1.8, 0, 0, .5, 1.1, 1.6)[d] - fern * .7
            f = '#b62600' if x in (-w, 21 + w) or d in (0, 4) and (x < 0 or x > 21) and d == 0 else G[int(np.clip(np.floor(t + BAYER[y % 4, (x0 + x) % 4]), 0, 4))]
            s[y, x0 + x] = rgb('#9d342f' if d == 4 else f)


def sasza(boden):
    """Sas'Za von hinten: Maske und Straehnen aus der Vorlage, Farben und Raster von hier. Liefert 4 deckende Bilder."""
    a = np.asarray(Image.open(os.path.join(HIER, 'quellen', 'golden-gate', 'sasza.png')).convert('RGB')).astype(int); h, w = a.shape[:2]; r, g, b = a[..., 0], a[..., 1], a[..., 2]; y, x = np.mgrid[:h, :w]; b4 = BAYER[y % 4, x % 4]
    haar = (b > r + 14) & (b > g + 6) & (y < 31); hell = a.sum(-1); aus = []
    # Haarton: Kugel mit Licht von oben links, dazu die Straehnen der Vorlage
    # und das helle Glanzband im Bogen, wie auf der Karte
    bl = np.where(haar, np.clip((hell - 90) / 420, 0, 1), 0); ku = 1.75 - np.hypot((x - 17) / 15, (y - 9) / 17) * 1.5; t = ku + bl * 1.5 + np.where(y > 24, -.5, 0)
    ton = leiter(['#14285a', '#2b457e', '#2f539d', '#4e77ca'], np.clip(t, 0, 3.0), b4)
    # Straehnen: faechern vom Wirbel nach unten, je Straehne links Licht, an der Kante dunkel; unten gezackt
    st = (x - 21.6) / (.62 + y * .02) + 60; lage = (st % 5) / 5; unten = haar & (y > 14)
    ton[unten] = leiter(['#14285a', '#2b457e', '#2f539d', '#4e77ca'], np.clip(2.75 - np.abs(lage - .4) * 3.4 - np.clip((y - 20) / 9, 0, 1) * 1.5, 0, 3), b4)[unten]
    haar &= ~((y == haar.shape[0] - 11) & (np.abs(lage - .95) < .16)); haar &= ~((y == 29) & (np.abs(lage - .95) < .2))
    e = np.hypot((x - 21.5) / 11.5, (y - 21) / 10.5); band = haar & (abs(e - 1) < .085) & (y < 19) & (x > 10) & (x < 34); ton[band] = rgb('#9ba3ca'); ton[band & (x > 13) & (x < 24) & (y < 13)] = rgb('#b4cff8')
    rand = haar & ~(np.roll(haar, 1, 0) & np.roll(haar, -1, 0) & np.roll(haar, 1, 1) & np.roll(haar, -1, 1)); ton[rand] = rgb('#14285a')
    HAUT, HD, OB, OBD, GR, GRD, GU, KO = '#f7e0b5', '#f4ae64', '#929292', '#535353', '#5b9438', '#2f4e1d', '#5a341a', '#1f0f04'
    # Rumpf von Hand (Koordinaten im 44x40-Ausschnitt, Mitte x 23): Nacken, Oberteil grau mit gruenem Traeger rechts, Taille, Guertel; Arme leicht abgespreizt
    K = ['..........kkkkkkkkkkkk..........', '..........kkooooooGGkk..........', '........kkOooooooodGGGkk........', '.......kHkOoooooooddGGkHk.......', '......kHhkOooooooodddgkHhk......', '......kHhkkddddddddddgkkHhk.....', '.....kHhk.kHHHHHHHhhhk.kHhk.....',
         '....kHHk..kbbbbbbbbbbk..kHHk....', '....kHhk.kbbBBbbbbbbbbk.kHhk....', '...kHHk..kbbbbbbbbbbbbk..kHHk...']
    F = {'k': KO, 'o': OB, 'O': '#b9b9b9', 'd': OBD, 'G': GR, 'g': GRD, 'H': HAUT, 'h': HD, 'b': GU, 'B': '#9d612f'}
    for i in range(4):
        ab = (0, 0, 1, 1)[i]; q = boden.copy()
        for v in range(h):                                                       # Schatten auf dem Weg nach rechts unten
            for u in range(w):
                if ((u - 31) / 15) ** 2 + ((v - 37) / 7) ** 2 < 1 and (u + v) % 2 == 0: q[v, u] = rgb('#5a341a')
        for v, z in enumerate(K):
            for u, c in enumerate(z):
                if c != '.' and 30 + v < h:
                    f = F[c]
                    if c == 'o' and (u - 10) / 12 > BAYER[v % 4, u % 4] + .15: f = '#7f7f7f'
                    if c == 'b' and (u - 10) / 13 > BAYER[v % 4, u % 4] + .1: f = '#3a2412'
                    q[30 + v, 6 + u] = rgb(f)
        for v in range(h - 1, -1, -1):
            for u in range(w):
                if not haar[v, u]: continue
                dx = (0, 0, 0, 1)[i] if v > 22 else 0                            # Haarspitzen schwingen einen Pixel nach
                if v + ab < h and u + dx < w: q[v + ab, u + dx] = ton[v, u]
        aus.append(q)
    return aus


def main():
    s = architektur(); offen = weg(s); g = wiese(s, offen)
    for x in SAEULEN: saeule(s, x)
    x, y, w, h = SAS; B = sasza(s[y:y + h, x:x + w]); s[y:y + h, x:x + w] = B[0]; speichern('sasza.png', np.hstack(B))
    speichern('szene.png', s); speichern('rand.png', np.hstack([s[:, :98][:, ::-1], s[:, -98:][:, ::-1]]))
    # Lichtstreif: hebt die Goldtoene unter einem schraegen Band um eine Stufe an
    G = [tuple(rgb(f)) for f in ('#cc2b00', '#ee6428', '#f29a3e', '#f8ca21', '#fad54a', '#fff196', '#ffffff')]; q = s[:88, 96:224]; stufe = np.full(q.shape[:2], -1)
    for i, f in enumerate(G): stufe[(q == f).all(-1)] = i
    stufe[(q == rgb('#e37435')).all(-1)] = 1; n = 16; a = leer(128, 88 * n); y2, x2 = np.mgrid[:88, :128]
    for i in range(n - 1):
        e = np.abs((x2 + (88 - y2) * .55) - (-14 + i * 15)); m = (stufe >= 0) & (np.clip(1.25 - e / 11, 0, 1) > BAYER[y2 % 4, x2 % 4]); neu = np.clip(stufe + 2, 0, 6); f = np.array([list(c) + [255] for c in G], 'uint8')[neu]; a[i * 88:(i + 1) * 88][m] = f[m]
    speichern('glanz.png', a)
    # Grashalme: feste Bueschel, die Spitzen neigen sich
    a = leer(W, 14 * 3); fr = [(xh, yh) for xh in range(2, W - 2, 3) for yh in (2 + int(zufall(xh, 3) * 3), 8 + int(zufall(xh, 4) * 4)) if zufall(xh, yh, 5) < .62]
    for xh, yh in fr:
        Y = 86 + yh
        if Y >= H or not g[Y, xh] or any(-8 <= xh - x0 < 32 for x0 in SAEULEN): continue
        hh = 2 + int(zufall(xh, yh, 6) * 3); hl = '#80bf59' if zufall(xh, yh, 7) < .3 else '#5b9438'
        for i in range(3):
            for k in range(hh + 1):
                dx = (0, 1, 0)[i] * (k == hh) + (0, 0, 1)[i] * (k >= hh - 1) * (zufall(xh, 8) < .5); yy_ = yh - k
                if 0 <= yy_ < 14 and xh + dx < W: a[i * 14 + yy_, xh + dx] = voll(hl if k >= hh - 1 else '#3a5a25')
    speichern('gras.png', a); m = a[:14, :, 3] > 0; s[86:100][m] = a[:14][m][:, :3]; speichern('szene.png', s); speichern('rand.png', np.hstack([s[:, :98][:, ::-1], s[:, -98:][:, ::-1]]))
    # Funkeln wie auf der Karte: kleines Kreuz, X, grosses Kreuz mit goldener Mitte
    a = leer(36, 9); w_, h_ = voll('#ffffff'), voll('#fff196'); c = 4
    for d in range(1, 2): 
        for e in (-d, d): a[c, c + e] = a[c + e, c] = w_
    a[c, c] = w_
    for d in (1, 2):
        for e in (-d, d): a[c + e, 9 + c + e] = a[c + e, 9 + c - e] = w_
    a[c, 9 + c] = h_
    for d in (1, 2, 3, 4):
        for e in (-d, d): a[c, 18 + c + e] = a[c + e, 18 + c] = w_ if d < 4 else h_
    for e in (-1, 1): a[c + e, 18 + c + e] = a[c + e, 18 + c - e] = h_
    a[c, 18 + c] = voll('#ffffff')
    for d in (1, 2):
        for e in (-d, d): a[c, 27 + c + e] = a[c + e, 27 + c] = w_ if d < 2 else h_
    speichern('funkel.png', a)
    if len(sys.argv) > 1:
        o = sys.argv[1]; os.makedirs(o, exist_ok=True); L = lambda n: Image.open(os.path.join(ZIEL, n)).convert('RGBA')
        for i, gi in enumerate((3, 9)):
            k = L('szene.png')
            def leg(b, x, y): k.paste(b, (x, y), b)
            leg(L('glanz.png').crop((0, gi * 88, 128, gi * 88 + 88)), 96, 0); leg(L('sasza.png').crop((i * 132, 0, i * 132 + 44, 40)), SAS[0], SAS[1])
            for j, (cx, cy) in enumerate(((36, 3), (3, 4), (20, 15), (11, 19), (44, 20), (55, 23), (70, 8), (61, 34), (24, 38), (51, 41))): leg(L('funkel.png').crop(((j + i) % 4 * 9, 0, (j + i) % 4 * 9 + 9, 9)), 84 + cx * 2 - 4, cy * 2 - 4)
            k.resize((1920, 600), 0).save(os.path.join(o, 'bild%d.png' % i))


if __name__ == '__main__':
    main()
