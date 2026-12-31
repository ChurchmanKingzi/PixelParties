#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Barrel Home" backen (public/areas/barrel-home/*.png).

Aufruf:  python3 scripts/grafik/barrel_home.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/Barrel_Home.png) in doppelter Aufloesung, zu den Seiten fortgesetzt: Krates, the Smartass liegt
in seinem Fass auf dem Ruecken, der Kopf haengt heraus: Kinn oben, das wilde weisse Haar unten auf dem Pflaster (ein JUNGE, kein alter Mann; die Karte zeigt genau
seinen auf den Kopf gestellten Sprite). Dahinter Steinmauer und Saeulenreihe, davor fliederfarbenes Kopfsteinpflaster (Kachel der Karte 16x16, Mauer 8x8). Dazugekommen sind Hund,
Laterne, Stab, Schale, Amphoren und Olivenbaum. Vorlagen quellen/barrel-home/ von PixelLab, Rezept im Kopf von skulltop_castle.py: Entwurf aus Kartenteilen,
zweimal /edit-images-v2 (zuerst Neuzeichnung, dann nur Requisiten), danach ein
Vereinfachungsdurchgang (Spielgestalter 31.12.2026: der Detailgrad war zu hoch; MASSSTAB fuer Area-Hintergruende: grosse ruhige Flaechen, etwa drei Toene je Material,
keine Sprenkel und Maserung, Figuren trotzdem schattiert und gerastert; „Simplify this pixel art strongly to the low level of detail of a Game Boy Advance overworld map …"), Bewegung mit /animate-with-text-v3 auf Ausschnitte (gross genug: hier taugt sie).
Kopfstehende Figuren richtet PixelLab eigenmaechtig auf: Krates darum im um 180 Grad gedrehten Ausschnitt gezeichnet und animiert, dann zurueckgedreht.

Ebenen (Komponente `BarrelHomeOverlay` in public/app-areas.jsx, Kunsthoehe 100):
  szene.png    320x100  Versatzstueck (deckend)
  rand.png     168x100  84x100 links und 84x100 rechts fuer sehr breite Bretter; die Saeulen laufen im 64er-Abstand weiter
  krates.png (er schlaeft durch, wacht nie auf), hund.png, laterne.png, olivenbaum.png  je 8 Bilder nebeneinander, nur die bewegten Pixel (Kaesten druckt das Skript aus)
  schein.png   64x40 x 3 Bilder untereinander: warmer Lichtschein der Laterne auf dem Pflaster
  z.png        5x5 x 2 Groessen (Schnarchen), falter.png 7x5 x 2 Bilder
"""
import os, sys
import numpy as np
from PIL import Image
from area_palette import BAYER, Mischer, bewegt, leer, rgb, streifen, voll
import area_palette

HIER = os.path.dirname(os.path.abspath(__file__))
QUELLE = os.path.join(HIER, 'quellen', 'barrel-home')
ZIEL = os.path.join(HIER, '..', '..', 'public', 'areas', 'barrel-home')
GRAU = ['#141414', '#222222', '#323232', '#535353', '#686868', '#7f7f7f', '#929292', '#b9b9b9', '#d2d2db', '#e6e6e6', '#ffffff']
FLIEDER = ['#1a1a2e', '#291f3d', '#282834', '#3e3e51', '#59606e', '#808898', '#7e7d9b', '#d6bbf1', '#c5b7a0', '#e2d8cb']
WARM = ['#1f0f04', '#27180c', '#3a2412', '#5a341a', '#6b4a2a', '#6e4421', '#72541d', '#784437', '#8e503a', '#9d612f', '#886c44', '#b06746', '#c7855b', '#ca874e', '#a89370',
        '#b29466', '#c5b7a0', '#e2d8cb', '#ffe469', '#fbe181', '#141414', '#393123']
HAUT = ['#9d612f', '#ca874e', '#f4ae64', '#f7e0b5']                       # Krates' Haut, dunkel -> hell
GRUEN = ['#0f2412', '#18300a', '#1a4128', '#2f4e1d', '#3a5a25', '#5b9438']
def satt(s): return lambda a: a.mean(-1, keepdims=True) + (a - a.mean(-1, keepdims=True)) * s
stein = Mischer(GRAU + FLIEDER, 0.9, lambda a: satt(1.3)(a) + np.array([5, -3, 0]))      # Schuss Rot: das Pflaster der Karte ist flieder, nicht blau
warm = Mischer(WARM, 0.6, satt(1.05))
laub = Mischer(GRUEN + ['#80bf59', '#5a341a'], 0.5, satt(1.15))


def haut(a, xx, yy):
    """Krates' Haut als Leiter mit gerasterten Uebergaengen: Grundton aus der Vorlage, dazu Woelbung (Licht von oben links, Schatten rechts unten)."""
    s = a.sum(-1); t = np.interp(s, [400, 500, 560, 625], [0, .6, 1.5, 2.0])
    gesicht = (yy > 64) & (xx > 149) & (xx < 170); arm = np.where(xx < 160, 149, 171)
    u = np.where(gesicht, ((xx - 158.5) / 8 + (yy - 71.5) / 6) / 1.3, ((xx - arm) / 3.5 + (yy - 60) / 14) / 1.1)
    t = np.where(s > 520, t - np.sign(u) * np.clip(np.abs(u) - .12, 0, 1.1) * 1.15, t * .5)      # Mitte ruhig, zum Rand immer dichter gerastert; Mund und Falten klar dunkel
    t = np.where((yy > 65) & (yy < 71) & (xx > 156) & (xx < 164) & (s < 590), 0, t)                  # laechelnder Mund
    i = np.clip(np.floor(t + BAYER[yy % 4, xx % 4]), 0, 3).astype(int)
    return np.array([rgb(h) for h in HAUT], 'uint8')[i]


FELL = ['#6b4a2a', '#9d612f', '#ca874e', '#f4ae64']


def fell(a, xx, yy):
    """Hundefell wie `haut`: Rumpf und Kopf als zwei Woelbungen, Licht von oben links, gerasterte Uebergaenge."""
    s = a.sum(-1); t = np.interp(s, [290, 350, 410, 470], [0, .9, 1.9, 2.2]); kopf = (xx - 121) ** 2 / 110 + (yy - 76) ** 2 / 100 < 1
    u = np.where(kopf, (xx - 120) / 11 * .7 + (yy - 74) / 10, (xx - 101) / 20 * .6 + (yy - 72) / 11)
    t = np.where(s > 380, t - np.sign(u) * np.clip(np.abs(u) - .12, 0, 1) * 1.15, t)
    i = np.clip(np.floor(t), 0, 3).astype(int)
    return np.array([rgb(h) for h in FELL], 'uint8')[np.clip(i + (np.clip((t - i - .32) / .36, 0, 1) > BAYER[yy % 4, xx % 4]), 0, 3)]      # Raster nur in schmalen Baendern zwischen den Toenen


def mische(bild, x0=0, y0=0):
    """Stein/Bart, Holz/Haut/Ton und Laub bekommen je eigene Farblisten; so wird das Pflaster fliederfarben, ohne dass die Haut vergilbt."""
    a = np.asarray(bild.convert('RGB'), int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; aus = stein(bild, x0, y0)
    w = r - b >= 34; l = (g - r >= 3) & (g - b >= 8)
    aus[w] = warm(bild, x0, y0)[w]; aus[l] = laub(bild, x0, y0)[l]
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; xx += x0; yy += y0
    d = w & (r > 150) & (xx > 143) & (xx < 178) & (yy > 52) & (yy < 80) & ~((yy < 60) & (xx > 153) & (xx < 167))      # Gesicht und Arme, nicht die Fasskante
    aus[d] = haut(a, xx, yy)[d]
    f = w & (r > 105) & (xx > 85) & (xx < 134) & (yy > 58) & (yy < 92)                              # Hund (die dunkle Kontur bleibt)
    aus[f] = fell(a, xx, yy)[f]
    return aus


def speichern(name, a): return area_palette.speichern(ZIEL, name, a)


KAESTEN = {'krates': (140, 61, 40, 38), 'hund': (84, 60, 34, 16), 'laterne': (192, 58, 16, 17), 'olivenbaum': (230, 2, 36, 32)}      # x, y, Breite, Hoehe; stehen so in der Komponente


def hund(roh):
    """Der Hund atmet: Rueckenpartie samt Kontur um einen Pixel anheben (selbst gebaut: PixelLab verschluckte in einem Bild die Kontur, das Atmen war kaum zu sehen)."""
    a = np.asarray(roh); x0, y0, w, h = KAESTEN['hund']; fell = (a[..., 0].astype(int) - a[..., 2]) >= 34
    oben = {x: next(y for y in range(56, 80) if fell[y, x]) for x in range(89, 120)}
    flach = [x for x in range(90, 119) if oben[x] == oben[x - 1]]                  # nur an waagerechten Stellen der Kontur absetzen, sonst reisst sie auf
    def heben(von, bis):
        l, r = min(flach, key=lambda x: abs(x - von)), min(flach, key=lambda x: abs(x - bis)); b = a.copy()
        for x in range(l, r):
            for y in range(oben[x] - 1, 73): b[y, x] = a[y + 1, x]
        return b
    B = [a, heben(95, 110), heben(90, 114)]; blatt = leer(w * 8, h); szene = mische(roh)[y0:y0 + h, x0:x0 + w]
    P = [mische(Image.fromarray(b))[y0:y0 + h, x0:x0 + w] for b in B]; U = np.any([(p != szene).any(-1) for p in P], 0)
    for i, n in enumerate((0, 0, 1, 2, 2, 2, 1, 0)): blatt[:, i * w:(i + 1) * w] = np.dstack([P[n], np.where(U, 255, 0)]).astype('uint8')
    speichern('hund.png', blatt)


def bewegungen(roh):
    M = {'krates': ((128, 40), lambda x, y: (x > 138) & (x < 184) & (y > 61)), 'laterne': ((176, 40), lambda x, y: (x > 191) & (x < 208) & (y > 57) & (y < 75)), 'olivenbaum': ((224, 0), lambda x, y: (x < 268) & (y < 34))}
    for n, (ab, m) in M.items():
        k, blatt = bewegt(roh, streifen(os.path.join(QUELLE, n + '.png')), ab, mische, 54, m, KAESTEN[n]); speichern(n + '.png', blatt); print(n, k)


def schein(szene):
    """Lichtschein der Laterne: nur Steinpixel, drei Weiten."""
    x0, y0, w, h = 167, 54, 64, 40; q = szene[y0:y0 + h, x0:x0 + w].astype(int); steinig = np.abs(q[..., 0] - q[..., 2]) < 60
    hell = q.sum(-1); yy, xx = np.mgrid[:h, :w]; e = np.hypot((xx - 32) / 30, (yy - 19) / 17); blatt = leer(w, h * 3)
    for i, r in enumerate((.82, .92, 1.02)):
        s = (1 - e / r) * .85; an = steinig & (s > BAYER[(yy + y0) % 4, (xx + x0) % 4]) & (hell > 230)
        blatt[i * h:(i + 1) * h][an] = np.where((hell > 390)[..., None], voll('#c7855b'), voll('#784437'))[an]
        kern = an & (e < .34) & (hell > 390); blatt[i * h:(i + 1) * h][kern] = voll('#f4ae64')
    speichern('schein.png', blatt)


def kleinteile():
    a = leer(10, 5)
    for x, y in [(x, 0) for x in range(4)] + [(x, 3) for x in range(4)] + [(2, 1), (1, 2)]: a[y, x] = voll('#ffffff')
    for x, y in [(x, 0) for x in range(5)] + [(x, 4) for x in range(5)] + [(3, 1), (2, 2), (1, 3)]: a[y, 5 + x] = voll('#ffffff')
    speichern('z.png', a)
    a = leer(14, 5); B = [['cc...cc', 'cwc.cwc', '.cwkwc.', '.cckcc.', '..c.c..'], ['..c.c..', '..ckc..', '..wkw..', '..ckc..', '...k...']]; C = {'c': '#f29a3e', 'w': '#fbe181', 'k': '#27180c'}
    for i, z in enumerate(B):
        for y, r in enumerate(z):
            for x, c in enumerate(r):
                if c != '.': a[y, i * 7 + x] = voll(C[c])
    speichern('falter.png', a)


def main():
    roh = Image.open(os.path.join(QUELLE, 'szene.png')).convert('RGB'); szene = mische(roh); speichern('szene.png', szene)
    speichern('rand.png', np.hstack([szene[:, 44:64], szene[:, :64], szene[:, :64], szene[:, :20]]))
    bewegungen(roh); hund(roh); schein(szene); kleinteile()
    if len(sys.argv) > 1:
        os.makedirs(sys.argv[1], exist_ok=True); k = Image.fromarray(szene).convert('RGBA'); s = Image.open(os.path.join(ZIEL, 'schein.png')).crop((0, 40, 64, 80)); k.paste(s, (167, 54), s)
        k.resize((1920, 600), 0).save(os.path.join(sys.argv[1], 'bild.png'))


if __name__ == '__main__':
    main()
