# -*- coding: utf-8 -*-
"""Idle-Animation für „Crying Seagulls“ (Creature) — fünf Möwen, jede einzeln animiert.

Quelle: src/crying-seagulls.png (57×38, vom Nutzer geschickt), fünf getrennte Figuren (8er-zusammenhängend):
  M1 fliegend nach links  (x 5–21,  y 0–12)   Rumpf-Mittellinie y 7
  M2 sitzend, Blick rechts (x 16–31, y 14–23)  Rumpf-Mittellinie y 18
  M3 sitzend, Blick rechts (x 23–38, y 23–32)  Rumpf-Mittellinie y 27
  M4 Kopf von vorn links  (x 0–9,   y 27–37)  schreit: Schnabel oben (y 34–35), Spalt (y 36), unten (y 37); Augen (3,33)/(6,33)
  M5 Kopf von vorn rechts (x 47–56, y 27–37)  wie M4

Aufruf:   python3 crying_seagulls.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/crying-seagulls.png + .json

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original):
* Nur M1 (oben links) fliegt: eigene Bahn (waagerecht bis 4 px hin und her, senkrecht bis 2 px); wechselt sie die Flugrichtung, dreht sie
  sich um (Schnabel immer vorn). Flügelschlag: oberhalb und unterhalb der Rumpf-Mittellinie wird sie zur Mitte hin gestaucht und
  wieder gestreckt (Nächster Nachbar, nur ganze Zeilen).
* M2 und M3 sitzen auf festem Grund (ihre Unterkante bleibt immer in ihrer Zeile): sie watscheln schrittweise hin und her (1 px je Schritt,
  beim Schritt duckt sich der Körper), drehen sich beim Richtungswechsel um und recken sich zum Schreien — jede zu eigenen Zeiten.
* Die beiden Möwen unten sitzen auf festem Grund: ihre Unterkante bleibt immer stehen. Sie schreien abwechselnd (der Schnabel öffnet
  sich nach oben: dunkler Schlund 1 px größer, Kopf und Oberschnabel heben sich) und blinzeln zu eigenen Zeiten.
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
AUGE_ZU = (169, 182, 182)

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
    """Sitzende Möwe auf festem Grund: die Unterkante bleibt immer stehen (kein Wippen, kein Rutschen). Beim Schreien öffnet sich
    der Schnabel nach OBEN: die Spaltzeile (y 36, dunkler Schlund zwischen Ober- und Unterschnabel) wird verdoppelt, Kopf und
    Oberschnabel heben sich 1 px, Unterschnabel und Unterkante bleiben."""
    t, x0, y0 = TEILE[k]
    img = t.copy()
    if BLINZ[k][0] <= i < BLINZ[k][1]:
        for ex in (3, 6):
            img[33 - y0, ex] = (*AUGE_ZU, 255)
    if any(a <= i < b for a, b in SCHREI[k]):
        spalt = 36 - y0
        img = np.concatenate([img[:spalt + 1], img[spalt:spalt + 1], img[spalt + 1:]], axis=0)
        L.einsetzen(f, img, x0 + PL, y0 - 1 + PT)
    else:
        L.einsetzen(f, img, x0 + PL, y0 + PT)


# Die beiden mittleren Möwen sitzen auf festem Grund (Unterkante bleibt immer in ihrer Zeile): sie watscheln schrittweise
# (1 px je Schritt, beim Schritt duckt sich der Körper 1 Zeile), drehen sich um, wenn sie die Richtung wechseln, und recken sich zum
# Schreien (eine Rumpfzeile verdoppelt, der Oberkörper hebt sich 1 px).
SITZER = {
    # Frame → (x-Versatz, Blick: +1 wie gezeichnet / −1 umgedreht); dazwischen gilt der letzte Eintrag
    1: {0: (0, 1), 10: (0, -1), 12: (-1, -1), 15: (-2, -1), 18: (-3, -1), 26: (-3, 1), 28: (-2, 1), 31: (-1, 1), 34: (0, 1)},
    2: {0: (0, 1), 6: (1, 1), 9: (2, 1), 18: (2, -1), 21: (1, -1), 24: (0, -1), 27: (0, 1)},   # dreht sich nur um, solange M2 weit links steht
}
SITZ_SCHREI = {1: (40, 46), 2: (31, 37)}


def sitz_frame(k, i, f):
    t, x0, y0 = TEILE[k]
    mitte = FLIEGER[k][0]
    plan = SITZER[k]
    s = max(z for z in plan if z <= i)
    dx, blick = plan[s]
    schritt = i in plan and i > 0 and plan[i][0] != plan[max(z for z in plan if z < i)][0]
    img = t if blick > 0 else t[:, ::-1]
    if SITZ_SCHREI[k][0] <= i < SITZ_SCHREI[k][1]:          # recken: eine Rumpfzeile mehr, Unterkante bleibt
        img = np.concatenate([img[:mitte + 1], img[mitte:mitte + 1], img[mitte + 1:]], axis=0)
        oy = y0 - 1
    elif schritt:                                           # Schritt: Körper duckt sich eine Zeile, Unterkante bleibt
        img = np.concatenate([img[:mitte], img[mitte + 1:]], axis=0)
        oy = y0 + 1
    else:
        oy = y0
    L.einsetzen(f, img, x0 + dx + PL, oy + PT)


def frame(i):
    f = L.leer(H, W)
    flug_frame(0, i, f)
    for k in (1, 2):
        sitz_frame(k, i, f)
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
