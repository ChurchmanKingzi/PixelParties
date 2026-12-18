# -*- coding: utf-8 -*-
"""Idle-Animation für „Crying Seagulls“ (Creature) — fünf Möwen, jede einzeln animiert.

Quelle: src/crying-seagulls.png (57×38, vom Nutzer geschickt), fünf getrennte Figuren (8er-zusammenhängend):
  M1 fliegend nach links  (x 5–21,  y 0–12)   Rumpf-Mittellinie y 7
  M2 fliegend nach rechts (x 16–31, y 14–23)  Rumpf-Mittellinie y 18
  M3 fliegend nach rechts (x 23–38, y 23–32)  Rumpf-Mittellinie y 27
  M4 Kopf von vorn links  (x 0–9,   y 27–37)  schreit: Schnabel oben (y 34–35), Spalt (y 36), unten (y 37); Augen (3,33)/(6,33)
  M5 Kopf von vorn rechts (x 47–56, y 27–37)  wie M4

Aufruf:   python3 crying_seagulls.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/crying-seagulls.png + .json

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original):
* Die drei fliegenden Möwen bewegen sich unabhängig voneinander auf eigenen Bahnen (waagerecht bis 4 px hin und her, senkrecht bis 2 px,
  eigene Takte); wechselt eine die Flugrichtung, dreht sie sich um (Schnabel immer vorn).
* Flügelschlag je eigene Periode: oberhalb und unterhalb der Rumpf-Mittellinie wird die Möwe zur Mitte hin gestaucht und wieder
  gestreckt (Nächster Nachbar, nur ganze Zeilen) — die Flügel schlagen, der Rumpf bleibt.
* Die beiden Köpfe unten schreien abwechselnd: der Unterschnabel klappt 1 px herunter (dunkler Schlund dazwischen), dabei ruckt der Kopf
  leicht hoch; sie wippen und rutschen etwas hin und her (unabhängig) und blinzeln zu eigenen Zeiten.
"""
import math
import sys
from collections import deque

import numpy as np

import anim_lib as L

N, MS = 48, 80
SLUG, KARTE = 'crying-seagulls', 'Crying Seagulls'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 7, 7, 5, 4
H, W = sh + PT + PB, sw + PL + PR
DUNKEL, AUGE_ZU = (35, 36, 34), (169, 182, 182)

# --- Möwen ausschneiden -------------------------------------------------------------------------------------------------
_m = spr[..., 3] > 0
_lab = -np.ones(_m.shape, int)
TEILE = []
for y in range(sh):
    for x in range(sw):
        if _m[y, x] and _lab[y, x] < 0:
            q = deque([(x, y)]); _lab[y, x] = len(TEILE); pts = []
            while q:
                px, py = q.popleft(); pts.append((px, py))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        X, Y = px + dx, py + dy
                        if 0 <= X < sw and 0 <= Y < sh and _m[Y, X] and _lab[Y, X] < 0:
                            _lab[Y, X] = len(TEILE); q.append((X, Y))
            xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
            x0, y0 = min(xs), min(ys)
            t = np.zeros((max(ys) - y0 + 1, max(xs) - x0 + 1, 4), np.uint8)
            for px, py in pts:
                t[py - y0, px - x0] = spr[py, px]
            TEILE.append((t, x0, y0))
assert len(TEILE) == 5
# (Mittellinie im Teil, Blickrichtung des Originals, Bahn: Ax, Px, φx, Ay, Py, φy, Flügelperiode)
FLIEGER = {
    0: (7, -1, 4.0, 48, 2.0, 2.0, 24, 0.7, 8),        # Startphasen so, dass jede Möwe anfangs in Blickrichtung fliegt
    1: (4, 1, 4.0, 24, 0.4, 1.5, 16, 2.1, 10),
    2: (4, 1, 3.5, 48, 5.8, 2.0, 12, 4.0, 12),
}


def bahn(k, i):
    _ml, _rs, ax, px, fx, ay, py, fy, _fp = FLIEGER[k]
    # Frame 0 = Original: Versatz relativ zur Startphase
    x = ax * (math.sin(2 * math.pi * i / px + fx) - math.sin(fx))
    y = ay * (math.sin(2 * math.pi * i / py + fy) - math.sin(fy)) / 2
    vx = math.cos(2 * math.pi * i / px + fx)
    return int(round(x)), int(round(y)), vx


def fluegel(t, mitte, s):
    """Oberhalb/unterhalb der Mittellinie zur Mitte hin stauchen (s < 1) bzw. strecken (s > 1); Rumpfzeile bleibt."""
    h, w = t.shape[:2]
    oben, unten = mitte, h - 1 - mitte
    no, nu = max(1, int(round(oben * s))), max(1, int(round(unten * s)))
    out = np.zeros((no + nu + 1, w, 4), np.uint8)
    for j in range(no + nu + 1):
        if j < no:
            src = mitte - oben + int((j) * oben / no) if no else mitte
        elif j == no:
            src = mitte
        else:
            src = mitte + 1 + int((j - no - 1) * unten / nu)
        out[j] = t[min(h - 1, max(0, src))]
    return out, no


def flug_frame(k, i, f):
    t, x0, y0 = TEILE[k]
    mitte, richtung, *_r, fp = FLIEGER[k]
    dx, dy, vx = bahn(k, i)
    if i:
        s = [1.0, 0.85, 0.7, 0.6, 0.7, 0.85, 1.0, 1.12, 1.2, 1.12, 1.0, 1.0][int(12 * (i % fp) / fp)]
        img, no = fluegel(t, mitte, s)
        oy = y0 + mitte - no
        if (vx < -0.2 and richtung > 0) or (vx > 0.2 and richtung < 0):    # Richtung gewechselt: umdrehen
            img = img[:, ::-1]
    else:
        img, oy = t, y0
    L.einsetzen(f, img, x0 + dx + PL, oy + dy + PT)


SCHREI = {3: [(6, 12), (26, 30)], 4: [(16, 21), (36, 41)]}
BLINZ = {3: (20, 22), 4: (6, 8)}


def kopf_frame(k, i, f):
    t, x0, y0 = TEILE[k]
    img = t.copy()
    schreit = any(a <= i < b for a, b in SCHREI[k])
    if schreit:                                              # Unterschnabel 1 px runter, Spalt dunkel
        big = np.zeros((img.shape[0] + 1, img.shape[1], 4), np.uint8)
        big[:img.shape[0]] = img
        by = 37 - y0
        for x in range(img.shape[1]):
            if img[by, x, 3] and tuple(int(v) for v in img[by, x, :3]) in ((212, 151, 16), (255, 181, 49)):
                big[by + 1, x] = img[by, x]
                big[by, x] = (*DUNKEL, 255)
        img = big
    if BLINZ[k][0] <= i < BLINZ[k][1]:
        for ex in (3, 6):
            img[33 - y0, ex] = (*AUGE_ZU, 255)
    ph = 2 * math.pi * i / 24 + (0 if k == 3 else 2.4)
    dx = int(round(1.4 * (math.sin(2 * math.pi * i / 48 + (0.5 if k == 3 else 3.0)) - math.sin(0.5 if k == 3 else 3.0))))
    dy = int(round(0.8 * (math.sin(ph) - math.sin(0 if k == 3 else 2.4)))) - (1 if schreit else 0)
    L.einsetzen(f, img, x0 + dx + PL, y0 + dy + PT)


def frame(i):
    f = L.leer(H, W)
    for k in (0, 1, 2):
        flug_frame(k, i, f)
    for k in (3, 4):
        kopf_frame(k, i, f)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, extra={'kern': {'x': PL, 'y': PT, 'w': sw, 'h': sh}})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=6)
