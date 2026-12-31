#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Barrel Home" backen (public/areas/barrel-home/*.png).

Aufruf:  python3 scripts/grafik/barrel_home.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/Barrel_Home.png) in doppelter Aufloesung, zu den Seiten fortgesetzt: Krates, the Smartass liegt
in seinem Fass auf dem Ruecken, der Kopf haengt heraus: Kinn oben, das wilde weisse Haar unten auf dem Pflaster (ein JUNGE, kein alter Mann; die Karte zeigt genau
seinen auf den Kopf gestellten Sprite). Dahinter Steinmauer und Saeulenreihe, davor fliederfarbenes Kopfsteinpflaster (Kachel der Karte 16x16, Mauer 8x8). Dazugekommen sind Hund,
Laterne, Stab, Schale, Amphoren und Olivenbaum. Vorlagen quellen/barrel-home/ von PixelLab, Rezept im Kopf von skulltop_castle.py: Entwurf aus Kartenteilen,
zweimal /edit-images-v2 (zuerst Neuzeichnung, dann nur Requisiten), Bewegung mit /animate-with-text-v3 auf Ausschnitte (gross genug: hier taugt sie).
Kopfstehende Figuren richtet PixelLab eigenmaechtig auf: Krates darum im um 180 Grad gedrehten Ausschnitt gezeichnet und animiert, dann zurueckgedreht.

Ebenen (Komponente `BarrelHomeOverlay` in public/app-areas.jsx, Kunsthoehe 100):
  szene.png    320x100  Versatzstueck (deckend)
  rand.png     168x100  84x100 links und 84x100 rechts fuer sehr breite Bretter; die Saeulen laufen im 64er-Abstand weiter
  krates.png   12 Bilder nebeneinander: 0-7 doesen, 8-11 die Augen oeffnen, grinsen, schliessen
  hund.png, laterne.png, olivenbaum.png  je 8 Bilder nebeneinander; ueberall nur die bewegten Pixel (Kaesten druckt das Skript aus)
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
GRAU = ['#141414', '#222222', '#323232', '#535353', '#686868', '#7f7f7f', '#929292', '#a8a8a8', '#b9b9b9', '#d2d2db', '#e6e6e6', '#ffffff']
FLIEDER = ['#1a1a2e', '#291f3d', '#282834', '#3e3e51', '#59606e', '#808898', '#7e7d9b', '#9ba3ca', '#b38ed7', '#d6bbf1', '#c5b7a0', '#e2d8cb']
WARM = ['#1f0f04', '#27180c', '#3a2412', '#5a341a', '#6b4a2a', '#6e4421', '#72541d', '#784437', '#8e503a', '#9d612f', '#886c44', '#b06746', '#c7855b', '#ca874e', '#a89370',
        '#b29466', '#c5b7a0', '#e2d8cb', '#ffe469', '#fbe181', '#141414', '#393123']
HAUT = ['#5a341a', '#8e503a', '#9d612f', '#c7855b', '#ca874e', '#e0c085', '#f4ae64', '#f7e0b5', '#141414', '#3a2412']
GRUEN = ['#0f2412', '#18300a', '#1a4128', '#2f4e1d', '#3a5a25', '#5b9438']
def satt(s): return lambda a: a.mean(-1, keepdims=True) + (a - a.mean(-1, keepdims=True)) * s
stein = Mischer(GRAU + FLIEDER, 0.3, lambda a: satt(1.3)(a) + np.array([5, -3, 0]))      # Schuss Rot: das Pflaster der Karte ist flieder, nicht blau
warm = Mischer(WARM, 0.6, satt(1.05))
haut = Mischer(HAUT, 0.9, lambda a: a * np.array([.985, .86, .73]))      # waermer, wie Krates' Sprite
AUGEN = ['#3866f0', '#0351c9']
laub = Mischer(GRUEN + ['#80bf59', '#5a341a'], 0.5, satt(1.15))


def mische(bild, x0=0, y0=0):
    """Stein/Bart, Holz/Haut/Ton und Laub bekommen je eigene Farblisten; so wird das Pflaster fliederfarben, ohne dass die Haut vergilbt."""
    a = np.asarray(bild.convert('RGB'), int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; aus = stein(bild, x0, y0)
    w = r - b >= 34; l = (g - r >= 3) & (g - b >= 8)
    aus[w] = warm(bild, x0, y0)[w]; aus[l] = laub(bild, x0, y0)[l]
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; xx += x0; yy += y0
    d = w & (r > 150) & (xx > 143) & (xx < 178) & (yy > 52) & (yy < 80) & ~((yy < 60) & (xx > 153) & (xx < 167))      # Gesicht und Arme, nicht die Fasskante
    aus[d] = haut(bild, x0, y0)[d]
    for h in AUGEN: aus[(a == rgb(h)).all(-1)] = rgb(h)
    return aus


def speichern(name, a): return area_palette.speichern(ZIEL, name, a)


def bewegungen(roh):
    M = {'krates': ((128, 40), lambda x, y: (x > 138) & (x < 184) & (y > 61)), 'hund': ((80, 52), lambda x, y: (x < 134) & (y > 60) & (y < 91)),
         'laterne': ((176, 40), lambda x, y: (x > 191) & (x < 208) & (y > 57) & (y < 75)), 'olivenbaum': ((224, 0), lambda x, y: (x < 268) & (y < 34))}
    for n, (ab, m) in M.items():
        k, blatt = bewegt(roh, streifen(os.path.join(QUELLE, n + '.png'), 12 if n == 'krates' else 8), ab, mische, 54, m); speichern(n + '.png', blatt); print(n, k)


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
    bewegungen(roh); schein(szene); kleinteile()
    if len(sys.argv) > 1:
        os.makedirs(sys.argv[1], exist_ok=True); k = Image.fromarray(szene).convert('RGBA'); s = Image.open(os.path.join(ZIEL, 'schein.png')).crop((0, 40, 64, 80)); k.paste(s, (167, 54), s)
        k.resize((1920, 600), 0).save(os.path.join(sys.argv[1], 'bild.png'))


if __name__ == '__main__':
    main()
