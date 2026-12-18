# -*- coding: utf-8 -*-
"""Idle-Animation für „The Master's Spy“ (Creature, Lv 0) — tauscht zu Beginn jedes Zuges eine Handkarte mit dem Gegner.

Quelle: Es gibt keinen eigenen Sprite; er ist aus der Kartenkunst `data/card-art/native/The_Masters_Spy.png` (76×51, ohne Alpha)
ausgeschnitten — Motiv ist die rothaarige Figur unten samt rotem Halo über ihrem Kopf (Zeilen 23–25 der Karte, 2 Farben) (von hinten, im schwarzen Umhang): Figur = zusammenhängende dunkle
(mittlere Helligkeit < 45) bzw. rote Pixel ab Zeile 27, ausgehend von ihrem Haar (36 | 33); vom Rand aus nicht erreichbare Löcher
(graue Umhangfalten) gehören dazu; Farben zu 8 Quellfarben zusammengefasst (Abstand < 22). Ausschnitt x 28–47, y 23–50 → src/the-masters-spy.png
(20×28; Halo Zeilen 0–2, Figur ab Zeile 5). Die Karte schneidet die Figur unten ab — die Unterkante bleibt so.

Aufruf:   python3 the_masters_spy.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/the-masters-spy.png + .json

Was ist was (x/y im 20×23-Sprite): rotes Haar (x 6–13, y 0–10, (165,34,34)/(120,21,24)/(81,18,13)/(41,10,8)) mit schwarzen
Haarspitzen; schwarzer Umhang mit grauen Falten (69,69,69)/(90,90,90) ab y 7.

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original) — ein Spion, der sich umsieht und heimlich Karten tauscht:
* Umschauen: der Kopf (das Haar) dreht sich nach links und nach rechts (1 px), dazwischen ruhig.
* Atmen: zweimal je Loop heben sich Kopf und Schultern 1 px (eine Umhangzeile wird verdoppelt), die Unterkante bleibt.
* Kartentausch: zweimal je Loop schiebt er eine Karte aus dem Umhang (einmal rechts, einmal links): sie zeigt erst ihre rote Rückseite,
  dreht sich (schmal → weiße Vorderseite) und verschwindet wieder im Umhang.
* Über seinem Kopf schwebt der rote Halo (aus der Kartenkunst, 3 Zeilen über der Figur): er steigt und sinkt langsam 1 px, ein heller
  Glanz läuft um den Ring.
* Die Unterkante der Figur ist der Ankerpunkt und bewegt sich nie.
"""
import math
import sys

import numpy as np

import anim_lib as L

N, MS = 48, 80
SLUG, KARTE = 'the-masters-spy', "The Master's Spy"
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 6, 6, 4, 2
H, W = sh + PT + PB, sw + PL + PR

SCHWARZ, GRAU, GRAU_H = (0, 0, 0), (69, 69, 69), (90, 90, 90)
ROT, ROT_D = (165, 34, 34), (120, 21, 24)
WEISS = (240, 240, 240)

_yy, _xx = np.mgrid[0:sh, 0:sw]
OY = 5                                                       # die Figur beginnt in Zeile 5; darüber der Halo (Zeilen 0–2)
HALO = (spr[..., 3] > 0) & (_yy <= 2)
HAAR = (spr[..., 3] > 0) & (_yy >= OY) & (_yy <= OY + 6) & (_xx >= 5) & (_xx <= 14)
HALO_HELL, HALO_DUNKEL = (250, 31, 27), (196, 4, 8)


def kopf(i):
    if 6 <= i < 12 or 30 <= i < 33:
        return -1
    if 18 <= i < 24 or 40 <= i < 43:
        return 1
    return 0


def atmen(i):
    return 1 if math.sin(2 * math.pi * i / 24 - 0.6) > 0.5 else 0


def halo_hub(i):
    """Der Halo schwebt: langsam 1 px auf und ab."""
    return -1 if math.sin(2 * math.pi * i / 24 + 0.4) - math.sin(0.4) > 0.6 else 0


def halo_glanz(halo, i):
    """Ein heller Glanz läuft um den Ring (Winkel um die Ringmitte), der Rest dunkler."""
    h = halo.copy()
    ys, xs = np.nonzero(h[..., 3])
    if not len(ys):
        return h
    cx, cy = xs.mean(), ys.mean()
    w0 = 2 * math.pi * i / 16
    for y, x in zip(ys, xs):
        d = (math.atan2((y - cy) * 3, x - cx) - w0) % (2 * math.pi)
        h[y, x] = (*(HALO_HELL if d < 2.4 else HALO_DUNKEL), 255)
    return h


KARTEN = [(10, 1), (34, -1)]                                  # (Start-Frame, Seite)


def karte(f, i, oy):
    for s, seite in KARTEN:
        t = i - s
        if not 0 <= t < 10:
            continue
        # raus (0–2), zeigen Rückseite (3–4), drehen schmal (5), Vorderseite (6–7), rein (8–9)
        raus = [1, 2, 3, 3, 3, 3, 3, 3, 2, 1][t]
        breite = 1 if t == 5 else 3
        vorder = t >= 6
        y0 = oy + PT + OY + 11
        x_rand = PL + (sw - 1 if seite > 0 else 0)
        for k in range(raus):
            x = x_rand + seite * (1 + k)
            for dy in range(4):
                if breite == 1 and k != 1:
                    continue
                rand = dy in (0, 3) or k == raus - 1 or (breite == 3 and k == 0)
                if vorder:
                    c = GRAU_H if rand else (ROT if (dy, k) == (1, 1) else WEISS)
                else:
                    c = ROT_D if rand else ROT
                X, Y = x, y0 + dy
                if 2 <= X < W - 2 and 2 <= Y < H - 2:
                    f[Y, X] = (*c, 255)


def frame(i):
    a = spr.copy()
    k = kopf(i)
    if k:
        haar, rest = L.trenne(a, HAAR)
        rest[HAAR] = (*SCHWARZ, 255)                          # hinter dem Haar: Umhang/Kragen
        rest[HAAR & (_yy <= OY + 1)] = 0                      # oben über dem Kopf ist nichts
        a = L.zusammen(sh, sw + 2, [(rest, 1, 0), (haar, 1 + k, 0)])[:, 1:sw + 1]
    halo, a = L.trenne(a, HALO)
    if i:
        halo = halo_glanz(halo, i)
    f = L.platz(a, H, W, PL, PT)                              # die Unterkante steht immer (Ankerpunkt)
    L.einsetzen(f, halo, PL, PT + (halo_hub(i) if i else 0))
    if atmen(i):
        f = L.streck_zeile(f, PT + OY + 14, 1)
    karte(f, i, 0)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    L.pruefe(frames, quelle=spr, erlaubt=[WEISS])
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, extra={'kern': {'x': PL, 'y': PT, 'w': sw, 'h': sh}})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=8)
