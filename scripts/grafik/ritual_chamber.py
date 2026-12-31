#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Ritual Chamber" backen (public/areas/ritual-chamber/*.png).

Aufruf:  python3 scripts/grafik/ritual_chamber.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/Ritual_Chamber.png) in doppelter Aufloesung, zu den Seiten verbreitert: Kellerraum von schraeg oben mit abgestufter Quadermauer und Nische,
zwei Wandfackeln, Plattenboden, rechts das Steinpult mit dem blutigen Buch, unten die Treppe - und in der Mitte das blutige Pentagramm. Es steht wie auf der Karte AUF DER SPITZE
(Kerzen: zwei oben, zwei seitlich, eine unten). Neu sind nur die Gerippe in den Ecken.
Vorlage quellen/ritual-chamber/szene.png von PixelLab (Rezept: skulltop_castle.py; Detailgrad: barrel_home.py): der leere Raum. Licht, Pentagramm, Kerzen, Flammen entstehen hier.
Licht: `licht(fackel, kerze)` multipliziert die Vorlage vor der Palettenumsetzung; das Flackern sind Bilder derselben Rechnung mit anderer Staerke (nur die geaenderten Pixel).

Ebenen (Komponente `RitualChamberOverlay` in public/app-areas.jsx, Kunsthoehe 100):
  raum.png      320x100  Versatzstueck (deckend, mit Pentagramm, Kerzen, Flammen in Ruhe)
  rand.png      196x100  98x100 links und rechts fuer sehr breite Bretter, an der Kante gespiegelt
  licht.png     200x64 x 3 Bilder untereinander (ab [LICHT]): Wand und Boden bei schwankendem Fackellicht
  flamme.png    12x12 x 4 Bilder nebeneinander (deckend, ab FACKELN[i] - (6, 9); linke und rechte Fackel untereinander)
  kerze.png     7x6 x 4 Bilder nebeneinander, 5 Zeilen (je Kerze eine, deckend)
  puls.png      58x56 x 16 Bilder nebeneinander (ab [PENTA]): Glut laeuft durch die Linien; letztes Bild leer
  augen.png     256x3 (ab x 32, y 74): rote Glut in den Augenhoehlen der Gerippe
"""
import os, sys
import numpy as np
from PIL import Image
from area_palette import BAYER, Mischer, leer, rgb, voll
import area_palette

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..', 'public', 'areas', 'ritual-chamber')
W, H = 320, 100
FACKELN = ((119, 8), (199, 8))                                                   # Fuss der Flamme (Mitte)
MX, MY, R = 160, 64, 20                                                          # Pentagramm: Mitte, Radius des Sterns
PENTA = (131, 36, 58, 56)
LICHT = (60, 0, 200, 64)
SPITZEN = [(MX + R * np.cos(np.radians(90 + 72 * k)), MY + R * np.sin(np.radians(90 + 72 * k))) for k in range(5)]   # unten beginnend, auf der Spitze stehend
yy, xx = np.mgrid[:H, :W]; B4 = BAYER[yy % 4, xx % 4]
FARBEN = ['#222222', '#282834', '#323232', '#3e3e51', '#535353', '#686868', '#59606e', '#27180c', '#3a2412', '#393123', '#4a2a10', '#5a341a', '#5a3c14', '#6b4a2a', '#6e4421', '#72541d', '#886c44',
          '#a89370', '#b29466', '#9d612f', '#7e7d9b', '#929292', '#c5b7a0', '#ebdcc1', '#8f0000', '#5b0102', '#c0141c', '#141414', '#784437', '#8e503a']
MISCH = Mischer(sorted(set(FARBEN)), .8)
BODEN = ['#222222', '#323232', '#3e3e51', '#535353', '#886c44', '#b29466']                    # kalt unten, warm im Fackelschein
MAUER = ['#1f0f04', '#27180c', '#3a2412', '#5a3c14', '#72541d', '#9d612f', '#ca874e']


def flaechen(a):
    """Masken Boden und Mauer der Vorlage (Grundriss von Hand, Gerippe, Pult und Fackelhalter ausgenommen)."""
    b = ((yy >= 16) & (xx >= 144) & (xx < 175)) | ((yy >= 32) & (xx >= 111) & (xx < 207)) | ((yy >= 48) & (xx >= 32) & (xx < 304)); b &= (yy < 90) | ((yy < 95) & (xx >= 112) & (xx < 208))
    pult = (xx >= 206) & (xx < 226) & (yy >= 33) & (yy < 63); summe = a.sum(-1); warm = a[..., 0] - a[..., 2] > 58
    ecke = ((xx < 62) | (xx > 256)) & (yy > 68); m = ~b & (yy < 48) & (xx >= 32) & (xx < 304) & ~pult
    halter = np.zeros((H, W), bool)
    for x, y in FACKELN: halter |= (np.abs(xx - x) < 5) & (yy > y) & (yy < 15)
    return b & ~(pult & ~((yy > 48) & (summe > 300) & (summe < 392) & ((xx < 210) | (xx > 222)))) & ~(ecke & ((summe > 345) | (summe < 215) | warm)), m & ~halter


def auf_leiter(farben, bild, weich=.62):
    """Helligkeit auf die Leiter; nur der mittlere Teil (`weich`) jedes Uebergangs wird gerastert, sonst bleibt die Flaeche ruhig."""
    L = area_palette.lab(np.asarray(bild, float))[..., 0]; K = area_palette.lab(np.array([rgb(f) for f in farben], float))[..., 0]
    t = np.interp(L, K, np.arange(len(farben))); g = np.floor(t); f = np.clip((t - g - .5) / weich + .5, 0, 1); return np.array([rgb(c) for c in farben], 'uint8')[np.clip(g + (f > B4), 0, len(farben) - 1).astype(int)]


def mische(bild):
    s = MISCH(bild); s[BM] = auf_leiter(BODEN, bild)[BM]; s[MM] = auf_leiter(MAUER, bild)[MM]; return s


def speichern(name, a): return area_palette.speichern(ZIEL, name, a)
def zufall(*k):
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / float(0x1000000)


def licht(roh, fackel=1.0, kerze=1.0):
    f = sum(np.exp(-(np.hypot(xx - x, (yy - y - 4) * 1.15) / 50) ** 2) for x, y in FACKELN) * fackel; k = sum(np.exp(-(np.hypot(xx - x, yy - y) / 13) ** 2) for x, y in SPITZEN) * kerze
    rand = np.clip((np.abs(xx - 159.5) - 75) / 85, 0, 1); amb = .60 - .16 * rand
    L = np.stack([amb * .96 + f * .47 + k * .20, amb * .96 + f * .40 + k * .16, amb * 1.02 + f * .26 + k * .06], -1)
    return Image.fromarray(np.clip(np.asarray(roh, float) * L, 0, 255).astype('uint8'))


def linie(x0, y0, x1, y1):
    n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1; aus = []
    for i in range(n + 1):
        p = (int(round(x0 + (x1 - x0) * i / n)), int(round(y0 + (y1 - y0) * i / n)))
        if not aus or aus[-1] != p: aus.append(p)
    return aus


def pentagramm(s):
    """Blutlinien: Stern in einem Zug, zwei Kreise, Zeichen dazwischen, Spritzer. Liefert {(x, y): Weg 0..1} fuer den Puls."""
    weg = {}; folge = [0, 2, 4, 1, 3, 0]; blut = {}
    for n in range(5):
        a, b = SPITZEN[folge[n]], SPITZEN[folge[n + 1]]; z = linie(*a, *b)
        for i, p in enumerate(z): weg[p] = (n + i / len(z)) / 5; blut[p] = 1; blut.setdefault((p[0], p[1] + 1), 0)
    for r, dick in ((R + 1.5, 0), (R + 6.5, 1)):
        for i in range(420):
            w = i / 420 * 2 * np.pi; p = (int(round(MX + r * np.cos(w))), int(round(MY + r * np.sin(w))))
            if zufall(int(w * 9), int(r), 3) < .07: continue                     # Luecken: mit dem Finger gezogen
            blut[p] = 1; weg.setdefault(p, ((w / (2 * np.pi) - .25) % 1))
            if dick: blut.setdefault((p[0], p[1] + 1), 0)
    Z = [((0, 0), (0, 1), (0, 2), (1, 1)), ((0, 0), (1, 1), (0, 2), (2, 0)), ((0, 1), (1, 0), (2, 1), (1, 2)), ((0, 0), (1, 0), (1, 1), (1, 2)), ((0, 2), (1, 1), (2, 2), (1, 0))]
    for k in range(10):                                                          # Zeichen zwischen den Kreisen
        w = np.radians(k * 36 + 18); cx, cy = MX + (R + 4) * np.cos(w) - 1, MY + (R + 4) * np.sin(w) - 1
        for u, v in Z[k % 5]: blut[(int(round(cx)) + u, int(round(cy)) + v)] = 0
    for k in range(34):                                                          # Spritzer nach aussen
        w = zufall(k, 11) * 6.283; r = R + 8 + zufall(k, 12) ** 2 * 11; p = (int(MX + r * np.cos(w)), int(MY + r * np.sin(w) * .95)); blut.setdefault(p, 0)
        if zufall(k, 13) < .4: blut.setdefault((p[0] + 1, p[1]), 0)
    for (x, y), v in blut.items():
        if not (0 <= x < W and 0 <= y < H): continue
        nass = zufall(x // 3, y // 3, 17); s[y, x] = rgb(('#c0141c' if nass > .72 else '#8f0000' if nass > .2 else '#780000') if v else '#5b0102')
    return weg


def kerze(q, x, y):
    """Kerze 3 breit, 7 hoch auf einer Wachslache; (x, y) = Mitte des Fusses."""
    for u, v, c in ((-3, 1, '#a89370'), (-2, 1, '#c5b7a0'), (-1, 1, '#ebdcc1'), (0, 1, '#c5b7a0'), (1, 1, '#a89370'), (2, 1, '#886c44'), (-2, 0, '#c5b7a0'), (2, 0, '#886c44'), (3, 1, '#3a2412'), (3, 2, '#3a2412'), (0, 2, '#3a2412'), (1, 2, '#3a2412'), (2, 2, '#3a2412'), (4, 2, '#3a2412')): q[y + v, x + u] = rgb(c)
    for v in range(-6, 1):
        for u, c in ((-1, '#ebdcc1'), (0, '#ebdcc1' if (v + x) % 2 else '#c5b7a0'), (1, '#a89370' if v % 2 else '#886c44')): q[y + v, x + u] = rgb(c)
    q[y - 6, x + 1] = rgb('#c5b7a0'); q[y - 4, x - 2] = rgb('#c5b7a0'); q[y - 3, x - 2] = rgb('#a89370'); q[y - 7, x] = rgb('#27180c')


def buch(s):
    """Aufgeschlagenes Buch auf dem Pult: zwei gewoelbte Seiten, Falz, zwei blutige Streifen wie auf der Karte, Tropfen an der Kante."""
    # Steinpult: Platte, Schaft, Sockel mit Licht von links; Schatten auf dem Boden nach rechts
    G = ['#222222', '#323232', '#535353', '#686868', '#929292']
    for y in range(57, 65):
        for x in range(214, 230):
            if ((x - 220) / 8.5) ** 2 + ((y - 61.5) / 2.6) ** 2 < 1: s[y, x] = rgb('#222222')
    for y0, y1, xl, xr, h in ((44, 48, 206, 225, 3.6), (48, 50, 209, 222, 1.6), (50, 58, 212, 219, 2.9), (57, 59, 210, 221, 3.8), (59, 63, 208, 223, 3.0)):
        for y in range(y0, y1):
            for x in range(xl, xr + 1):
                q = (x - xl) / (xr - xl); t = h - q * 1.7 - (y == y1 - 1) * .7 + (y == y0) * .5; s[y, x] = rgb('#222222' if x in (xl, xr) or (y == y1 - 1 and y1 in (48, 63)) else G[int(np.clip(np.floor(t + B4[y, x] - .3), 1, 4))])
    for y in range(34, 45):
        for x in range(207, 225):
            d = x - 215.5; rand = x in (207, 224) or y == 44 or (y == 34 and abs(d) < 1)
            if y == 34 and (abs(d) < 3 or x in (207, 224)): continue
            if rand: s[y, x] = rgb('#5a3c14'); continue
            t = 2.5 - (abs(d) < 1) * 2 - np.clip((3.2 - abs(d)) / 3, 0, 1) * 1.2 - (y - 34) / 11 * .9 - (d > 0) * .25; s[y, x] = rgb(['#886c44', '#b29466', '#c5b7a0', '#ebdcc1'][int(np.clip(np.floor(t + B4[y, x]), 0, 3))])
    for x0, y1, c, k in ((211, 41, '#8f0000', '#5b0102'), (218, 43, '#e92f38', '#8f0000')):
        for y in range(35, y1): s[y, x0] = rgb('#c0141c' if y < 38 and c != '#8f0000' else c if c == '#8f0000' else '#c0141c'); s[y, x0 + 1] = rgb(k)
        s[y1, x0] = rgb(c if c == '#8f0000' else '#c0141c'); s[45, x0] = rgb('#8f0000'); s[46, x0] = rgb('#5b0102')


def flammen(s):
    F = {'r': '#b62600', 'o': '#ff7d00', 'g': '#ffb91a', 'w': '#fff196'}
    K = [['..o..', '..g..', '.ogo.', '.gwg.', '..g..'], ['.....', '..o..', '.og..', '.gwo.', '..g..'], ['..o..', '.og..', '.ggo.', '.gwg.', '..g..'], ['...o.', '..go.', '.ogo.', '.gwg.', '..g..']]
    blatt = np.zeros((6 * 5, 7 * 4, 3), 'uint8')
    for z, (x, y) in enumerate(SPITZEN):
        x, y = int(round(x)), int(round(y)); grund = s[y - 13:y - 7, x - 3:x + 4].copy()
        for i in range(4):
            q = grund.copy(); q[5, 3] = rgb('#27180c')
            for v, zeile in enumerate(K[(i + z) % 4]):
                for u, c in enumerate(zeile):
                    if c != '.': q[v + (0 if v < 5 else 0), u + 1] = rgb(F[c])
            blatt[z * 6:z * 6 + 6, i * 7:i * 7 + 7] = q
        s[y - 13:y - 7, x - 3:x + 4] = blatt[z * 6:z * 6 + 6, :7]
    speichern('kerze.png', blatt)
    f2 = np.zeros((24, 48, 3), 'uint8'); v2, u2 = np.mgrid[:12, :12]
    for z, (x, y) in enumerate(FACKELN):
        x0, y0 = x - 6, max(0, y - 9 + 1); grund = s[0:12, x0:x0 + 12].copy()
        for i in range(4):
            q = grund.copy(); t = (8 - v2) / 9.0; mitte = 5.6 + np.sin(i * 1.571 + v2 * .75 + z) * np.clip(t, 0, 1) * 1.5; br = np.where(v2 <= 8, 3.6 * np.clip(1.15 - t, 0, 1) ** .8, 0); e = np.abs(u2 - mitte) / np.maximum(br, .1)
            for g, c in ((1.0, 'r'), (.86, 'o'), (.58, 'g'), (.3, 'w')):
                m = (e < g) & (v2 <= 8) & ((c not in 'gw') | (v2 > (3 if c == 'g' else 5) - (i % 2))); q[m] = rgb(F[c])
            fz = ((3, 0), (8, 1), (4, 1), (7, 0))[i]; q[fz[1], fz[0]] = rgb('#ff7d00'); f2[z * 12:z * 12 + 12, i * 12:i * 12 + 12] = q
        s[0:12, x0:x0 + 12] = f2[z * 12:z * 12 + 12, :12]
    speichern('flamme.png', f2)


def main():
    global BM, MM
    roh = Image.open(os.path.join(HIER, 'quellen', 'ritual-chamber', 'szene.png')).convert('RGB'); a = np.asarray(roh).astype(int).copy()
    a[:, 319] = a[:, 318]; BM, MM = flaechen(a); pult = (xx >= 203) & (xx < 229) & (yy >= 33) & (yy < 64)      # gemaltes Pult durch Mauer und Boden ersetzen, buch() zeichnet es neu
    wand = pult & (yy < 48) & (xx >= 207); a[wand] = (98, 80, 40); MM |= wand; BM &= ~wand; unten = pult & (yy >= 49); a[unten] = (124, 109, 92); BM |= pult & (yy >= 48); MM &= ~BM
    knochen = (yy > 68) & (yy < 90) & (((xx > 32) & (xx < 62)) | ((xx > 256) & (xx < 304))) & (a.sum(-1) > 345); a[knochen] = np.clip(a[knochen] * 1.5, 0, 255)
    for x, y in FACKELN:                                                         # gemalte Flammen durch Mauer ersetzen
        m = (yy < y + 1) & (np.abs(xx - x) < 7) & (a[..., 0] - a[..., 2] > 120); a[m] = (150, 92, 44)
    roh = Image.fromarray(a.astype('uint8')); s = mische(licht(roh)); ruhe = s.copy(); weg = pentagramm(s); fest = np.zeros((H, W), bool)
    for x, y in SPITZEN: kerze(s, int(round(x)), int(round(y)))
    buch(s); fest = (s != ruhe).any(-1); fest[33:64, 206:229] = True; vor = s.copy(); flammen(s); fest |= (s != vor).any(-1)
    for x, y in FACKELN: fest[0:13, x - 6:x + 6] = True
    speichern('raum.png', s); speichern('rand.png', np.hstack([s[:, :98][:, ::-1], s[:, -98:][:, ::-1]]))
    x0, y0, w, h = LICHT; blatt = leer(w, h * 3)
    for i, (f, k) in enumerate(((1.13, 1.1), (.86, .9), (.97, 1.15))):
        n = mische(licht(roh, f, k)); m = ((n != ruhe).any(-1) & ~fest)[y0:y0 + h, x0:x0 + w]; blatt[i * h:(i + 1) * h][m] = np.dstack([n, np.full((H, W), 255, 'uint8')])[y0:y0 + h, x0:x0 + w][m]
    speichern('licht.png', blatt)
    x0, y0, w, h = PENTA; n = 16; blatt = leer(w * n, h); frei = lambda x, y: (s[y, x] == vor[y, x]).all() and tuple(s[y, x]) in {tuple(rgb(c)) for c in ('#c0141c', '#8f0000', '#780000')}
    for (x, y), t in weg.items():
        if not (x0 <= x < x0 + w and y0 <= y < y0 + h) or not frei(x, y): continue
        for i in range(n - 1):
            d = (i / (n - 5)) * 1.0 - t                                         # Kopf laeuft den Zug entlang, danach gluehen alle Linien kurz auf und verlöschen
            c = '#ffe469' if 0 <= d < .035 else '#ff8b1a' if 0 <= d < .10 else '#ff491a' if 0 <= d < .22 else '#e92f38' if 0 <= d < .6 else '#c80000' if d >= .6 else None
            if i >= n - 4: c = ('#ff491a', '#e92f38', '#c80000')[i - n + 4]
            if c: blatt[y - y0, i * w + x - x0] = voll(c)
    speichern('puls.png', blatt); augen = leer(256, 3)
    for x, y, c in ((35, 75, '#ff491a'), (36, 75, '#c80000'), (35, 76, '#c80000'), (36, 76, '#8f0000'), (39, 75, '#ff491a'), (281, 74, '#c80000'), (282, 74, '#ff491a'), (281, 75, '#8f0000'), (282, 75, '#c80000')): augen[y - 74, x - 32] = voll(c)
    speichern('augen.png', augen)
    if len(sys.argv) > 1:
        o = sys.argv[1]; os.makedirs(o, exist_ok=True); L = lambda f: Image.open(os.path.join(ZIEL, f)).convert('RGBA')
        for i, p in enumerate((None, 6)):
            k = L('raum.png')
            def leg(b, x, y): k.paste(b, (x, y), b)
            if p is not None: leg(L('licht.png').crop((0, 0, LICHT[2], LICHT[3])), LICHT[0], LICHT[1]); leg(L('puls.png').crop((p * w, 0, p * w + w, h)), x0, y0)
            k.resize((1920, 600), 0).save(os.path.join(o, 'bild%d.png' % i))


if __name__ == '__main__':
    main()
