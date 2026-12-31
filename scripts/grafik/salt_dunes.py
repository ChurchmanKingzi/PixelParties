#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „The Salt Dunes" backen (public/areas/the-salt-dunes/*.png).

Aufruf:  python3 scripts/grafik/salt_dunes.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/The_Salt_Dunes.png), auf Brettbreite gezogen und zu den Seiten fortgesetzt: weich fliessende Salzduenen in Weiss und reinem Grau; eine
scharfe weisse Kammlinie windet sich als S von unten links nach hinten, dahinter gerippte Haenge, rechts unten die dunkle Leeseite. Vorlage quellen/the-salt-dunes/szene.png von
PixelLab (Rezept: skulltop_castle.py; Detailgrad: barrel_home.py): weichgezeichneter Entwurf aus der Karte, Neuzeichnung, zweiter Durchgang fuer die Seiten.
Farben: nur Helligkeit, auf eine Leiter aus neun neutralen Palettentoenen gelegt; gerastert wird nur im schmalen Band zwischen zwei Toenen (weiche Verlaeufe, ruhige Flaechen).

Ebenen (Komponente `TheSaltDunesOverlay` in public/app-areas.jsx, Kunsthoehe 100):
  szene.png     320x100  Versatzstueck (deckend)
  rand.png      196x100  98x100 links und rechts fuer sehr breite Bretter, an der Kante gespiegelt
  wehen.png     320x100 x 4 Bilder untereinander: Windstriche, die den Formen der Haenge folgen (senkrecht zum Helligkeitsgefaelle)
  fahne.png     44x20 x 8 Bilder nebeneinander: Salzfahne, die der Wind von einem Kamm reisst (nahtlose Schleife)
  schleier.png  160x26   treibende lange Windstriche (wiederholbar)
  flosse.png    22x14 x 6 Bilder nebeneinander: Rueckenflosse des Salt Shark (pixelgenau aus seinem Sprite): 0-2 taucht auf, 3-5 schwimmt mit Kielwelle
  glitzer.png   5x5 x 3 Bilder
"""
import os, sys
import numpy as np
from PIL import Image
from area_palette import BAYER, WURZEL, lab, leer, rgb, voll
import area_palette

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..', 'public', 'areas', 'the-salt-dunes')
W, H = 320, 100
LEITER = ['#535353', '#686868', '#7f7f7f', '#929292', '#a8a8a8', '#b9b9b9', '#d2d2db', '#e6e6e6', '#ffffff']
STUFE = [float(lab(np.array(rgb(h), float))[0]) for h in LEITER]                 # Lab-Helligkeit je Ton


def speichern(name, a): return area_palette.speichern(ZIEL, name, a)
def zufall(*k):
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / float(0x1000000)


def tonstufen(roh):
    """Helligkeit der Vorlage (etwas gespreizt) -> Leiterplatz als Kommazahl."""
    L = lab(np.asarray(roh, float)); l = np.interp(L[..., 0], [54, 62, 70, 78, 86, 93, 100], [42, 54, 65, 75, 85, 94, 100])
    return np.interp(l, STUFE, range(len(LEITER)))


def malen(t, band=.4):
    yy, xx = np.mgrid[:H, :W]; i = np.clip(np.floor(t), 0, len(LEITER) - 1).astype(int); hoch = np.clip((t - i - (1 - band) / 2) / band, 0, 1) > BAYER[yy % 4, xx % 4]
    return np.array([rgb(h) for h in LEITER], 'uint8')[np.clip(i + hoch, 0, len(LEITER) - 1)]


def glatt(t, n):
    for _ in range(n): p = np.pad(t, 1, mode='edge'); t = (p[1:-1, 1:-1] * 2 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 6
    return t


def wehen(t):
    """Windstriche: je 7-15 Pixel den Hoehenlinien nach (nach rechts), eine Stufe heller als der Grund; vier Bilder kommen, wandern, vergehen."""
    g = glatt(t, 14); gy, gx = np.gradient(g); blatt = leer(W, H * 4)
    for n in range(74):
        x, y = zufall(n, 31) * (W - 4), 3 + zufall(n, 32) * (H - 6); lang = 7 + int(zufall(n, 33) * 9); p = n % 4; weg = []
        for _ in range(lang + 4):
            u, v = int(round(x)), int(round(y))
            if not (0 <= u < W and 0 <= v < H): break
            weg.append((u, v)); dx, dy = gy[v, u], -gx[v, u]; b = np.hypot(dx, dy)
            dx, dy = (1, .12) if b < 1e-3 else (dx / b, dy / b)
            if dx < 0: dx, dy = -dx, -dy
            dx, dy = dx + .55, dy; b = np.hypot(dx, dy); x += dx / b; y += dy / b
        for i in range(4):
            z = (i + p) % 4
            if z == 0: continue
            for u, v in (weg[1:lang - 2], weg[:lang], weg[4:])[z - 1]:
                s = int(round(t[v, u])); blatt[i * H + v, u] = voll(LEITER[min(8, s + (2 if z == 2 and s < 6 else 1))] if s < 8 else '#e6e6e6')
    speichern('wehen.png', blatt)


def fahne():
    """Koerner stroemen vom Kamm (links) nach rechts, steigen kurz, sinken und duennen aus; Weg je Koern in acht Bildern um ein Achtel weiter."""
    w, h, n = 44, 20, 8; blatt = leer(w * n, h)
    for k in range(210):
        ph, hoehe, tempo, dick = zufall(k, 41), zufall(k, 42), .75 + zufall(k, 43) * .45, zufall(k, 44)
        for i in range(n):
            t = (ph + i / n) % 1; x = t * 42 * tempo; mitte = 11.5 - np.sin(min(1, t * 1.3) * np.pi * .7) * 4.5 + t * t * 5; y = mitte + (hoehe - .5) * (2.5 + 12 * t)
            if zufall(k, 45) < t * 1.25 - .15: continue
            rand = abs(hoehe - .5) * 2; c = '#ffffff' if rand < .55 else '#e6e6e6' if rand < .8 else '#d2d2db'
            for e in range(3 if rand < .5 and t < .6 else 2 if rand < .8 else 1):
                u, v = int(x) - e, int(round(y))
                if 0 <= u < w and 0 <= v < h: blatt[v, i * w + u] = voll(c)
    speichern('fahne.png', blatt)


def schleier():
    """Wenige lange, leicht versetzte Windstriche (kein Punktraster: das flimmert auf den ruhigen Haengen)."""
    a = leer(160, 26)
    for n in range(15):
        x, y, l = int(zufall(n, 51) * 160), 1 + int(zufall(n, 52) * 22), 7 + int(zufall(n, 53) * 17); hell = zufall(n, 54) > .4
        for u in range(l):
            if u in (2, l - 4, l - 2): continue                                   # Enden franst aus
            a[y + (u > l * .45) + (u > l * .8), (x + u) % 160] = voll('#ffffff' if hell and 2 < u < l - 4 else '#e6e6e6')
    speichern('schleier.png', a)


def flosse():
    s = Image.open(os.path.join(WURZEL, 'data', 'creature-animations', 'salt-shark.png')).convert('RGBA'); f = np.asarray(s.crop((9, 3, 19, 14)), int); fh, fw = f.shape[:2]
    ton = ['#141414', '#323232', '#535353', '#686868', '#7f7f7f', '#929292', '#a8a8a8', '#b9b9b9', '#d2d2db']; T = np.array([rgb(h) for h in ton]); blatt = leer(22 * 6, 14)
    for i in range(6):
        q = blatt[:, i * 22:(i + 1) * 22]; tief = (8, 5, 2, 0, 0, 0)[i]; grund = 12
        for y in range(fh):
            for x in range(fw):
                v = 1 + y + tief
                if f[y, x, 3] > 128 and v < grund: q[v, 8 + x] = list(T[np.abs(T - f[y, x, :3]).sum(1).argmin()]) + [255]
        # aufgeworfenes Salz am Fuss und Spur dahinter
        for x in range(6, 20):
            if (x + i) % 3: q[grund, x] = voll('#ffffff' if (x + i) % 2 else '#d2d2db')
        for x in range(0, 9):
            if (x + i) % 4 < 2: q[grund + (x % 3 == 0) * 1 - (0 if x > 4 else 0), x] = voll('#e6e6e6' if x > 3 else '#b9b9b9')
        if i > 2:
            for x, y in ((19, 11 - i % 2), (20, 10 + i % 2), (6, 11 - (i + 1) % 2)): q[y, x] = voll('#ffffff')
    speichern('flosse.png', blatt)


def glitzer():
    a = leer(15, 5); w, h, d = voll('#ffffff'), voll('#e5edfa'), voll('#a5b0c0'); a[2, 2] = w; a[2, 7] = w; a[2, 12] = w
    for e in (-1, 1): a[2 + e, 7] = a[2, 7 + e] = w; a[2 + 2 * e, 7] = a[2, 7 + 2 * e] = d; a[2 + e, 12 + e] = a[2 + e, 12 - e] = h; a[2 + e, 12] = a[2, 12 + e] = d
    speichern('glitzer.png', a)


def main():
    roh = Image.open(os.path.join(HIER, 'quellen', 'the-salt-dunes', 'szene.png')).convert('RGB'); t = tonstufen(roh); s = malen(t)
    speichern('szene.png', s); speichern('rand.png', np.hstack([s[:, :98][:, ::-1], s[:, -98:][:, ::-1]])); wehen(t); fahne(); schleier(); flosse(); glitzer()
    if len(sys.argv) > 1:
        os.makedirs(sys.argv[1], exist_ok=True); L = lambda n: Image.open(os.path.join(ZIEL, n)).convert('RGBA')
        for i in range(4):
            k = L('szene.png')
            def leg(b, x, y): k.paste(b, (x, y), b)
            leg(L('wehen.png').crop((0, i * H, W, i * H + H)), 0, 0); leg(L('schleier.png'), 40 + i * 20, 20)
            for j, (x, y) in enumerate(((203, 26), (283, 20), (99, 2))): f = (i * 2 + j * 3) % 8; leg(L('fahne.png').crop((f * 44, 0, f * 44 + 44, 20)), x, y)
            leg(L('flosse.png').crop(((i + 2) * 22, 0, (i + 2) * 22 + 22, 14)), 205 + i * 6, 66); k.resize((1920, 600), 0).save(os.path.join(sys.argv[1], 'bild%d.png' % i))


if __name__ == '__main__':
    main()
