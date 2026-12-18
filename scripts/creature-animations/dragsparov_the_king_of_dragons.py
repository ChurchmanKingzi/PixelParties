# -*- coding: utf-8 -*-
"""Idle-Animation für „Dragsparov, the King of Dragons“ (Creature) — dicker, halb weißer, halb grauer Drache mit bunter Narrenkappe
und Narrenzepter (Puppenkopf am Stab).

Quelle: aus der Kartenkunst `data/card-art/native/Dragsparov_the_King_of_Dragons.png` (76×51, ohne Alpha) ausgeschnitten — ersetzt den
früheren Sprite aus MotiveRussia.xcf (damals gab es noch keine Kartenkunst). Der weiße Drache steht vor verschneitem Grund, darum:
Hintergrund = vom Bildrand aus erreichbar, ohne den schwarzen Umriss (mittlere Helligkeit < 60) oder grelle Kappenfarben (Sättigung > 140)
zu überqueren; Figur = die zusammenhängende Restfläche um (37 | 32); Farben zu 36 Quellfarben zusammengefasst (Abstand < 24); vier braune
Ast-Pixel am Rand entfernt. Ausschnitt x 26–51, y 13–43 → src/dragsparov-the-king-of-dragons.png (26×31).

Aufruf:   python3 dragsparov_the_king_of_dragons.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/dragsparov-the-king-of-dragons.png + .json

Was ist was (x/y im 26×31-Sprite): Narrenkappe y 0–8 (rot, links gelb/orange, rechts grün/blau); Gesicht mit hellblauen Augen (9,9) und
(14,9); Körper links weiß, rechts grau bis zur Standlinie y 30; Narrenzepter rechts (x ≥ 21): Puppenkopf mit Gesicht (x 20–24, y 6–13),
brauner Stab bis zum Boden.

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original):
* Narrenkappe wackelt: die oberen Kappenzeilen (y 0–5) schaukeln 1 px hin und her, als bimmelten die Schellen (zweimal je Loop).
* Zepter wiegt sich: der Stab neigt sich, oben bis 1 px, am Boden fest (Zeilenversatz, wächst nach oben), gegen die Kappe versetzt.
* Atmen: zweimal je Loop hebt sich der Oberkörper 1 px (texturierte Bauchzeile y 20), die Standlinie bleibt.
* Blinzeln (Frames 30–32): die hellblauen Augen werden zu dunklen Strichen.
"""
import math
import sys

import numpy as np

import anim_lib as L
import anim_textur as TX

N, MS = 48, 80
SLUG, KARTE = 'dragsparov-the-king-of-dragons', 'Dragsparov, the King of Dragons'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 4, 4, 4, 2
H, W = sh + PT + PB, sw + PL + PR

AUGEN = [(9, 9), (14, 9)]
LID = (26, 26, 26)
_yy, _xx = np.mgrid[0:sh, 0:sw]
_op = spr[..., 3] > 0
KAPPE = _op & (_yy <= 5)
ZEPTER = _op & (_xx >= 21) & (_yy >= 6)


def kappe(i):
    return [0, 1, 1, 0, -1, -1][(i // 2) % 6] if (4 <= i < 16 or 28 <= i < 40) else 0


def zepter(i, y):
    s = math.sin(2 * math.pi * i / 24 + 1.5) - math.sin(1.5)
    return int(round(0.6 * s * (sh - 1 - y) / (sh - 1 - 6)))


def atmen(i):
    return 1 if math.sin(2 * math.pi * i / 24 - 0.7) > 0.45 else 0


def frame(i):
    a = spr.copy()
    if 30 <= i < 33:
        for x, y in AUGEN:
            a[y, x] = (*LID, 255)
    kap, rest = L.trenne(a, KAPPE)
    zep, koerper = L.trenne(rest, ZEPTER)
    f = L.platz(koerper, H, W, PL, PT)
    # Zepter zeilenweise geneigt
    z = L.leer(H, W)
    for y in range(sh):
        d = zepter(i, y)
        for x in np.nonzero(zep[y, :, 3])[0]:
            z[y + PT, x + PL + d] = zep[y, x]
    L.einsetzen(f, z, 0, 0)
    L.einsetzen(f, L.platz(kap, H, W, PL + kappe(i), PT), 0, 0)
    if atmen(i):
        f = TX.streck_zeile(f, PT + 20, 1)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, extra={'kern': {'x': PL, 'y': PT, 'w': sw, 'h': sh}})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=8)
