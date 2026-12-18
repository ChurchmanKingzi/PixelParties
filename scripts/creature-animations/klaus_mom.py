# -*- coding: utf-8 -*-
"""Idle-Animation für „Klaus' Mom“ (Creature) — holt einmal pro Zug einen Decay Magic Spell aus Deck oder Ablage auf die Hand.

Quelle: Es gibt keinen eigenen Sprite; er ist aus der Kartenkunst `data/card-art/native/Klaus_Mom.png` (76×51, ohne Alpha)
ausgeschnitten — Motiv ist die Frau in Rot (von hinten, schwarzes Haar) samt der Bratpfanne in ihrer erhobenen linken Hand.
Figur: Zeile für Zeile von Hand abgegrenzt (x 34–49, y 19–41 der Karte: Haar, rotes Oberteil, beide Hände, braune Hose und Schuhe).
Pfanne: Kasten x 28–37, y 19–27 der Karte; weg ist, was vom Kastenrand aus über Wand-/Leistenbraun oder (ab Zeile 21) Fliesengrau
erreichbar ist. Herd, Arbeitsplatte und Fliesen bleiben weg. Die Kunst ist hier rauschfrei, alle Farben sind unverändert übernommen
→ src/klaus-mom.png (22×23).

Aufruf:   python3 klaus_mom.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/klaus-mom.png + .json

Was ist was (x/y im 22×23-Sprite): Bratpfanne x 0–10, y 0–8 (grauer Rand oben, dunkler Boden, brauner Stiel schräg hinunter zur
Hand); erhobene linke Hand x 6–8, y 9–11; rote Haarspange x 6–8, y 3–4; Haar x 8–19, y 0–14; rotes Oberteil y 9–18; rechte Hand
x 19–21, y 14–17; Hose/Schuhe y 19–22 (Unterkante = Fußsohlen = Ankerpunkt).

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original) — sie steht mit erhobener Bratpfanne da:
* Pfanne: im 12er-Takt wippt sie Pfanne samt Hand kurz 1 px hoch (dreimal je Loop), einmal je Loop holt sie 2 px aus;
  die Hand bleibt dabei auch an ihrer Ruhelage gezeichnet, damit der Arm nie abreißt.
* Kopf: zweimal je Loop neigt sie den Kopf (obere Haarzeilen 1 px zur Seite).
* Atmen: zweimal je Loop hebt sich der Oberkörper samt Pfanne 1 px (eine rote Oberteil-Zeile wird texturiert eingefügt).
* Die Fußsohlen (Unterkante) sind der Ankerpunkt und bewegen sich nie.
"""
import math
import sys

import numpy as np

import anim_lib as L
import anim_textur as TX

N, MS = 48, 80
SLUG, KARTE = 'klaus-mom', "Klaus' Mom"
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 4, 4, 5, 2
H, W = sh + PT + PB, sw + PL + PR

_yy, _xx = np.mgrid[0:sh, 0:sw]
_op = spr[..., 3] > 0
SPANGE = np.zeros((sh, sw), bool)
for x, y in [(6, 3), (7, 3), (8, 3), (6, 4), (7, 4)]:          # rote Haarspange (Karte x 34–36, y 22–23)
    SPANGE[y, x] = True
PFANNE = _op & ~SPANGE & (((_yy == 0) & (_xx <= 10)) | ((_yy == 1) & (_xx <= 9)) | ((_yy >= 2) & (_yy <= 8) & (_xx <= 6)))
HAND = _op & (((_yy == 9) & (_xx >= 6) & (_xx <= 8)) | ((_yy == 10) & (_xx >= 6) & (_xx <= 8)) | ((_yy == 11) & (_xx >= 6) & (_xx <= 7)))
WERKZEUG = PFANNE | HAND
KOPF = _op & ~WERKZEUG & (_yy <= 3) & (_xx >= 10)            # obere Haarzeilen (Scheitel)
ATEM_ZEILE = 16                                               # ganz rote Oberteil-Zeile unter der Haarspitze


def pfanne(i):
    """Hub der Pfanne (dy ≤ 0): kurzes Wippen im 12er-Takt, im letzten Takt weiter ausgeholt."""
    p = i % 12
    if i >= 36:
        return [0, 0, 0, 0, 0, -1, -2, -2, -1, 0, 0, 0][p]
    return [0, 0, 0, 0, 0, 0, -1, -1, 0, 0, 0, 0][p]


def kopf(i):
    if 8 <= i < 18:
        return -1
    if 26 <= i < 34:
        return 1
    return 0


def atmen(i):
    return 1 if math.sin(2 * math.pi * i / 24 - 0.7) > 0.45 else 0


def frame(i):
    a = spr.copy()
    werkzeug, a = L.trenne(a, WERKZEUG)
    k = kopf(i)
    if k:
        scheitel, a = L.trenne(a, KOPF)
        a = L.zusammen(sh, sw, [(a, 0, 0), (scheitel, k, 0)])
    f = L.platz(a, H, W, PL, PT)
    dy = pfanne(i)
    if dy:
        hand = werkzeug.copy()
        hand[~HAND] = 0
        L.einsetzen(f, hand, PL, PT)                          # der Arm bleibt dran: die Hand an ihrer Stelle …
    L.einsetzen(f, werkzeug, PL, PT + dy)                     # … und Pfanne samt Hand darüber, angehoben
    if atmen(i):
        f = TX.streck_zeile(f, PT + ATEM_ZEILE, 1)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    assert all((f[PT + sh - 1] == frames[0][PT + sh - 1]).all() for f in frames), 'Fußsohlen bewegen sich'
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, extra={'kern': {'x': PL, 'y': PT, 'w': sw, 'h': sh}})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=8)
