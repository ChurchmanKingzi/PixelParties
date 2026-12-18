# -*- coding: utf-8 -*-
"""Idle-Animation für „Blackport Soldier #55“ (Creature, Lv 0) — ein junger Soldat, der sehr unsicher wirkt.

Quelle: src/blackport-soldier-55.png (15×24, vom Nutzer geschickt): schwarzes, strubbeliges Haar (y 0–7), Gesicht y 7–10 mit Augen
(4–5, 8–9) und (8–9, 9) (Weiß (246,255,255), Iris (148,65,24), rechts oben ein hellblauer Glanz (172,213,255)), lila Uniform
(y 11–20) mit goldener Gürtelschnalle, Beine y 21–23.

Aufruf:   python3 blackport_soldier_55.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/blackport-soldier-55.png + .json

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original) — alles soll Unsicherheit zeigen:
* Zittern: in zwei Schüben (Frames 10–17 und 34–41) bibbert der Oberkörper samt Kopf 1 px hin und her, die Knie schlottern gegenläufig;
  Schuhe und Fußsohlen (y 22–23) bleiben immer an ihrem Platz — sie sind der Ankerpunkt.
* Ducken: zwischen den Schüben zieht er den Kopf ein und macht sich klein (eine Rumpfzeile entfällt, Kopf und Schultern sinken 1 px,
  die Füße bleiben).
* Nervöse Blicke: die Augen huschen zur Seite (links, rechts, wieder links), nie lange in der Mitte.
* Doppeltes Blinzeln kurz hintereinander (Frames 28–29 und 31–32): die Augen schließen sich zu einem dunklen 2-px-Strich.
* Angstschweiß: zweimal je Loop springt ein Schweißtropfen (hellblau/weiß aus dem Sprite) von seiner Stirn und fällt weg; er berührt
  die Figur nie.
"""
import math
import sys

import numpy as np

import anim_lib as L

N, MS = 48, 80
SLUG, KARTE = 'blackport-soldier-55', 'Blackport Soldier #55'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 9, 9, 6, 2
H, W = sh + PT + PB, sw + PL + PR

WEISS, IRIS, HAUT, STRICH = (246, 255, 255), (148, 65, 24), (246, 205, 139), (49, 24, 0)
TROPFEN, TROPFEN_HELL = (172, 213, 255), (246, 255, 255)
AUGEN = {'l': [(4, 9), (5, 9)], 'r': [(8, 9), (9, 9)]}
AUGEN_OBEN = [(5, 8), (8, 8)]
KNIE_AB = 21
RUMPF_ZEILE = 17


def zittern(i):
    for s in (10, 34):
        if s <= i < s + 8:
            return (1, 0, -1, 0, 1, -1, 0, 1)[i - s]
    return 0


def ducken(i):
    return 1 if 19 <= i < 31 or 43 <= i < 47 else 0


def blick(i):
    """−1 Blick nach links, +1 nach rechts (wie gezeichnet). Die Augen sind nur 2 px breit — eine Mitte gibt es nicht; die Augen
    huschen hin und her (links kurz, wieder zurück, nochmal links)."""
    return -1 if 3 <= i < 9 or 15 <= i < 18 or 38 <= i < 42 else 1


def blinzeln(i):
    return i in (28, 29, 31, 32)


def augen(a, i):
    if blinzeln(i):
        for pts in AUGEN.values():
            for x, y in pts:
                a[y, x] = (*STRICH, 255)
        for x, y in AUGEN_OBEN:
            a[y, x] = (*HAUT, 255)
        return
    b = blick(i)
    for pts in AUGEN.values():
        (x0, y0), (x1, y1) = pts
        if b < 0:                                           # Iris links, Weiß rechts
            a[y0, x0] = (*IRIS, 255); a[y1, x1] = (*WEISS, 255)


def tropfen(f, i, oy):
    """Schweißtropfen springt von der Stirn (rechts) ab und fällt im Bogen weg (Frames 4–11 und 26–33)."""
    for s, seite in ((4, 1), (26, -1)):
        t = i - s
        if not 0 <= t < 8:
            continue
        x0 = PL + (12 if seite > 0 else 2)
        y0 = PT + 5 + oy
        x = x0 + seite * (1 + t)
        y = y0 - 2 + int(round(0.35 * (t - 3) ** 2)) - 1
        figur = f[:, :, 3] > 0
        pts = [(x, y, TROPFEN), (x, y - 1, TROPFEN_HELL)]
        if all(2 <= X < W - 2 and 2 <= Y < H - 2 and not figur[Y - 1:Y + 2, X - 1:X + 2].any() for X, Y, _ in pts):
            for X, Y, c in pts:                                 # ganzer Tropfen oder gar nicht, 1 px Abstand zur Figur
                f[Y, X] = (*c, 255)


def frame(i):
    a = spr.copy()
    augen(a, i)
    oben, unten = L.trenne(a, np.arange(sh)[:, None].repeat(sw, 1) < KNIE_AB)
    z = zittern(i)
    d = ducken(i)
    f = L.leer(H, W)
    o = L.platz(oben, H, W, PL + z, PT)
    if d:
        o = L.streck_zeile(o, RUMPF_ZEILE + PT, -1)          # eine Rumpfzeile weniger: Kopf und Schultern sinken 1 px
    u = L.platz(unten, H, W, PL, PT)
    if z and i % 2:                                         # Knie (Zeile 21) schlottern gegenläufig; Schuhe und Sohlen bleiben fest (Anker)
        knie = PT + KNIE_AB
        zeile = u[knie].copy()
        u[knie] = 0
        u[knie, max(0, -z):W + min(0, -z)] = zeile[max(0, z):W + min(0, z)]
    f = L.zusammen(H, W, [(u, 0, 0), (o, 0, 0)])
    tropfen(f, i, d)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    kern = {'x': PL, 'y': PT, 'w': sw, 'h': sh}
    L.speichern(SLUG, KARTE, frames, MS, prev, face_x=PL + 7.0, extra={'kern': kern})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=8)
