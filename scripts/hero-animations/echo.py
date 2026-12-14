# -*- coding: utf-8 -*-
"""Idle-Animation für „Echo, Child of the Salt Dunes“ (Hero).

Quelle: src/echo-child-of-the-salt-dunes.png (18×22, vom Nutzer geschickt): Junge mit wirrem, dunklem Haar (331815) samt dunkelgrüner
Strähne links, auf der Stirn eine Sand-/Salzsturm-Schutzbrille (zwei orange Gläser (130,52,23)/(173,69,31) mit rosa Lichtern
(255,182,156), x 6–8 und 11–13, y 4–6), Augen (7–8, 8–9) und (11–12, 8–9), brauner Umhang; unten halbtransparenter Bodenschatten.

Aufruf:   python3 echo.py <tag> [ms]

Ablauf (48 Frames à 90 ms; Frame 0 = Original):
* Wind: die abstehenden Haarsträhnen wehen in Böen nach rechts (Spitzen 1 px, bei starker Böe auch das Mittelstück) — oben die zwei
  Spitzen (6,0)/(7,1) und (10,0)/(11,1), seitlich (3,2)/(4,3), (15,2)/(15,3), rechts (17,7)/(16,8), links die grüne Strähne (1,6).
  Jede Strähne hat ihre eigene Böen-Phase (wirres Haar), der Ansatz bleibt am Kopf.
* Sandkörner (Farben des Umhangs/Sands aus dem Sprite) wehen von links nach rechts vorbei; sie berühren die Figur nie (in ihrer Nähe
  bleiben sie unsichtbar, als flögen sie hinter ihm vorbei).
* Atmen: zweimal je Loop hebt sich der Oberkörper samt Kopf 1 px (Umhangzeile y 15 wird verdoppelt); Füße und Schatten bleiben.
* Blinzeln (Frames 30–32): die Augen schließen sich zu einem dunklen 2-px-Strich.
* Brille: einmal je Loop huscht ein heller Glanz schräg über beide Gläser.
"""
import math
import sys

import numpy as np
from PIL import Image

from anim_common import rgb, save_outputs

SRC = np.array(Image.open('src/echo-child-of-the-salt-dunes.png').convert('RGBA')).astype(int)
SH, SW = SRC.shape[:2]
P = 4
H, W = SH + 2 * P, SW + 2 * P
N = 48

# Strähnen: Liste (Pixel, Anteil) — Anteil 1 = Spitze, 0.5 = Mittelstück; Phase der Böe
STRAEHNEN = [
    ([((6, 0), 1.0), ((7, 1), 0.5)], 0.0),
    ([((10, 0), 1.0), ((11, 1), 0.5)], 1.3),
    ([((3, 2), 1.0), ((4, 3), 0.5)], 2.4),
    ([((15, 2), 1.0), ((15, 3), 0.5)], 0.7),
    ([((17, 7), 1.0), ((16, 8), 0.5)], 3.6),
    ([((1, 6), 1.0)], 4.6),
]
for pts, _ in STRAEHNEN:
    for (x, y), _a in pts:
        assert SRC[y, x, 3] == 255, (x, y)

AUGEN = [(7, 8), (8, 8), (11, 8), (12, 8), (7, 9), (8, 9), (11, 9), (12, 9)]
LID, LIDSTRICH = rgb('a98955'), rgb('271300')          # Haut / dunkler Strich
BLINZELN = range(30, 33)
GLAESER = {(x, y) for x in list(range(6, 9)) + list(range(11, 14)) for y in range(4, 7)}
GLANZ = rgb('ffffff')
ATEM_ZEILE = 15
SAND = [rgb('c2a16d'), rgb('a98955'), rgb('d7aa6c'), rgb('c9b5a8')]


def boe(i, ph):
    """Windstärke 0…1: Böen mit eigener Phase je Strähne, dazu ein zweiter, schnellerer Anteil (unruhig)."""
    v = 0.5 + 0.35 * math.sin(2 * math.pi * i / 24 + ph) + 0.15 * math.sin(2 * math.pi * i / 8 + 2.1 * ph)
    return 0.0 if i == 0 else v


def atmen(i):
    return 1 if math.sin(2 * math.pi * i / 24 - 0.5) > 0.4 else 0


def glanz(i):
    """Schräger, 1 px schmaler Glanzstreifen (x + y = k) über die Gläser, Frames 12–19."""
    t = i - 12
    if not 0 <= t < 8:
        return set()
    k = 10 + 2 * t
    return {(x, y) for (x, y) in GLAESER if x + y == k and x <= 8} | \
           {(x, y) for (x, y) in GLAESER if x + y - 5 == k and x >= 11}


def frame(i):
    s = SRC.copy()
    if i in BLINZELN:
        for x, y in AUGEN:
            s[y, x] = LID if y == 8 else LIDSTRICH
    for x, y in glanz(i):
        s[y, x] = GLANZ
    out = np.zeros((H, W, 4), int)
    out[P:P + SH, P:P + SW] = s
    # Strähnen herauslösen und versetzt wieder einsetzen (auf der Leinwand, damit sie über den Spriterand hinaus wehen können)
    moves = []
    for pts, ph in STRAEHNEN:
        w = boe(i, ph)
        for (x, y), anteil in pts:
            dx = (1 if w > 0.55 else 0) if anteil == 1.0 else (1 if w > 0.85 else 0)
            moves.append((x + P, y + P, dx, out[y + P, x + P].copy()))
            out[y + P, x + P] = 0
    for x, y, dx, c in moves:
        out[y, x + dx] = c
    if atmen(i):                                           # Oberkörper + Kopf 1 px hoch, Zeile 15 doppelt
        y0 = P + ATEM_ZEILE
        out[:y0] = out[1:y0 + 1]
    # Sandkörner
    m = out[:, :, 3] > 0
    nah = m.copy()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            nah |= np.roll(np.roll(m, dy, 0), dx, 1)
    for k in range(5):
        t = (i + k * 19) % (W - 2)                         # 1 px je Frame; W - 2 = 24 teilt N = 48 → nahtlos
        x = 1 + t
        y = 2 + (k * 7) % (H - 4) + int(round(math.sin(2 * math.pi * i / 16 + k)))
        if 1 <= x < W - 1 and 1 <= y < H - 1 and not nah[y, x]:
            out[y, x] = SAND[k % len(SAND)]
    return out


if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else 'v'
    frames = [frame(i) for i in range(N)]
    save_outputs(f'echo_idle_{tag}', frames, int(sys.argv[2]) if len(sys.argv) > 2 else 90, scale=10, check_edges=True)
