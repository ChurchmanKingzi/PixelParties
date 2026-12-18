# -*- coding: utf-8 -*-
"""Idle-Animation für „Undead Guardian Angel“ (Creature) — untoter Engel mit Totenschädel, schwarzem Haar, violettem Heiligenschein
und Knochenflügeln.

Quelle: src/undead-guardian-angel.png (22×30, vom Nutzer neu geschickt; ersetzt den früheren 22×59-Ausschnitt aus Motive.xcf mit der
Engelsstatue — die Statue gehört nicht mehr dazu, der Engel schwebt frei).

Aufruf:   python3 undead_guardian_angel.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/undead-guardian-angel.png + .json

Was ist was (x/y im 22×30-Sprite, violetter Auraumriss (45,0,105)):
* Heiligenschein: Ring x 6–15, y 0–4.
* Kopf mit schwarzem Haar und Schädel (x 4–17, y 5–16), rote Augen (7,12) und (14,12) — leuchten nicht.
* Knochenflügel: links x 0–3, rechts x 18–21 (in Zeile 11 bis x 4 bzw. ab x 17), y 11–23: Knochenstäbe (white/grau) mit Aura-Umriss;
  Schultergelenk oben innen bei (4 | 11) bzw. (17 | 11).
* Rumpf, Hände (braun) und Beine (y 25–29).

Ablauf (48 Frames à 75 ms = 3,6 s; Frame 0 = Original):
* Flügelschlag (Periode 16 → dreimal je Loop): jeder Knochenflügel dreht sich als Ganzes um sein Schultergelenk — Abschlag nach außen
  oben bis 35°, dann zurück und leicht nach innen (−8°, hinter den Körper); Nächster Nachbar mit Kantenglättung (anim_flieger.drehen).
  Offene Kanten der gedrehten Knochen bekommen den violetten Aura-Umriss.
* Schweben: der ganze Engel steigt beim Abschlag und sinkt beim Aufschlag (bis 2 px), leicht nachlaufend.
* Heiligenschein: er hängt dem Steigen/Sinken 1 Frame nach (schwebt sichtbar frei über dem Kopf); ein heller Lichtpunkt läuft um den Ring.
"""
import math
import sys

import numpy as np

import anim_lib as L
import anim_flieger as F

N, MS = 48, 75
SLUG, KARTE = 'undead-guardian-angel', 'Undead Guardian Angel'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 9, 9, 5, 4
H, W = sh + PT + PB, sw + PL + PR

AURA = (45, 0, 105)
RING_HELL = (122, 94, 163)

_yy, _xx = np.mgrid[0:sh, 0:sw]
_op = spr[..., 3] > 0
FL_L = _op & (_yy >= 11) & (_yy <= 23) & ((_xx <= 3) | ((_yy == 11) & (_xx <= 4)))
FL_R = _op & (_yy >= 11) & (_yy <= 23) & ((_xx >= 18) | ((_yy == 11) & (_xx >= 17)))
HALO = _op & (_yy <= 4)
GELENK = {'l': (4.0, 11.0), 'r': (17.0, 11.0)}
PER = 16
FARBEN = {tuple(int(v) for v in p[:3]) for p in spr.reshape(-1, 4) if p[3]}


def winkel(i):
    """Flügelwinkel in Grad (positiv = Spitze nach außen/oben): schneller Abschlag, langsamer Aufschlag."""
    t = (i % PER) / PER
    if t < 0.35:
        return 35 * math.sin(math.pi / 2 * t / 0.35)
    if t < 0.8:
        return 35 * math.cos(math.pi / 2 * (t - 0.35) / 0.45) - 8 * math.sin(math.pi * (t - 0.35) / 0.9)
    return -8 * math.sin(math.pi * (1 - t) / 0.4) if t < 1 else 0.0


def hub(i):
    """Steigen beim Abschlag (nachlaufend), bis 2 px."""
    return -int(round(1.0 + math.sin(2 * math.pi * (i % PER) / PER - 1.2))) + int(round(1.0 + math.sin(-1.2)))


def ring_glanz(halo, i):
    h = halo.copy()
    ys, xs = np.nonzero(h[..., 3])
    pts = [(x, y) for y, x in zip(ys, xs) if tuple(int(v) for v in h[y, x, :3]) != AURA]
    if not pts:
        return h
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    pts.sort(key=lambda p: math.atan2((p[1] - cy) * 3, p[0] - cx))
    x, y = pts[(i // 2) % len(pts)]
    h[y, x] = (*RING_HELL, 255)
    return h


def frame(i):
    if i == 0:
        return L.platz(spr, H, W, PL, PT)
    dy = hub(i)
    dy_halo = hub((i - 1) % N)
    w = math.radians(winkel(i))
    fl, rest = L.trenne(spr, FL_L | FL_R)
    fl_l, fl_r = L.trenne(fl, FL_L)
    halo, koerper = L.trenne(rest, HALO)
    f = L.leer(H, W)
    gedreht = L.leer(H, W)
    for teil, seite in ((fl_l, 'l'), (fl_r, 'r')):
        gx, gy = GELENK[seite]
        e = L.platz(teil, H, W, PL, PT + dy)
        e = F.drehen(e, gx + PL, gy + PT + dy, w if seite == 'l' else -w, glatt=True)
        L.einsetzen(gedreht, e, 0, 0)
    # Aura-Umriss um die gedrehten Knochen (nur an freien Kanten)
    m = gedreht[..., 3] > 0
    for y, x in zip(*np.nonzero(m)):
        if tuple(int(v) for v in gedreht[y, x, :3]) == AURA:
            continue
        for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            X, Y = x + ddx, y + ddy
            if 0 <= X < W and 0 <= Y < H and not m[Y, X] and not gedreht[Y, X, 3]:
                gedreht[Y, X] = (*AURA, 255)
    L.einsetzen(f, gedreht, 0, 0)                            # Flügel hinter dem Körper
    L.einsetzen(f, L.platz(koerper, H, W, PL, PT + dy), 0, 0)
    L.einsetzen(f, L.platz(ring_glanz(halo, i), H, W, PL, PT + dy_halo), 0, 0)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    print('Winkel:', [round(winkel(i)) for i in range(PER)], 'Hub:', [hub(i) for i in range(PER)])
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, extra={'kern': {'x': PL, 'y': PT, 'w': sw, 'h': sh}})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=8)
