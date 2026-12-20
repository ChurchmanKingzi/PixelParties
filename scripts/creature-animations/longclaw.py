# -*- coding: utf-8 -*-
"""Idle-Animation für „Longclaw“ — gekrönter Kerl in roter Kapuze, lila Gesicht, Eisklauen an Händen und Füßen.

Quelle: der vom Nutzer gelieferte Sprite (18×26, unverändert) → src/longclaw.png.

Aufruf:   python3 longclaw.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/longclaw.png + .json

Was ist was (x/y im 18×26-Sprite): goldene Krone x 6–11, y 0–3 (fff6ac/ffde5a/ffb418/e68310, rote Steine); lila Gesicht x 6–11,
y 6–12: Augenbrauen schwarz, schräg zur Mitte ((6|7)–(7|8) links, (11|7)–(10|8) rechts), Augen weiß mit rotem Glimmen
((6|9)+(7|9), (10|9)+(11|9)), Grinsen als hellblaue/weiße Linie (7|11), (8|12), (9|12); lila Hände x 1–3 und 14–16, y 15–17,
darunter hängen die Eisklauen (hellblau acd5ff) bis Zeile 20; Füße y 21–24 mit Eisklauen; Unterkante = Ankerpunkt.

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original):
* Grinsen: aus dem schiefen Grinsen wird ein breites (rechter Mundwinkel hoch), dann ein Zähnegrinsen (weiße Zähne), und zurück.
* Augenbraue: zum Zähnegrinsen hebt er smug die rechte Augenbraue 1 px, das Auge darunter öffnet sich weiter.
* Eisklauen: erst die linke, dann die rechte Hand wischt mit den Klauen (die unteren Klauenzeilen 1 px zur Mitte und nach außen).
* Krone: einmal je Loop läuft ein heller Glanz schräg über die Krone, danach blitzt über ihrer Spitze ein kleiner Stern
  (berührt die Krone nicht).
* Atmen: zweimal je Loop hebt sich der Oberkörper 1 px (eine Kapuzenzeile unter dem Gesicht wird texturiert eingefügt).
* Die Unterkante (Füße) bewegt sich nie.
"""
import math
import sys

import numpy as np

import anim_lib as L
import anim_textur as TX

N, MS = 48, 80
SLUG, KARTE = 'longclaw', 'Longclaw'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 3, 3, 6, 2
H, W = sh + PT + PB, sw + PL + PR


def farbe(x, y):
    return tuple(int(v) for v in spr[y, x, :3])


EIS, WEISS, SCHWARZ = farbe(7, 11), farbe(9, 12), farbe(6, 7)
GESICHT, GESICHT_RAND = farbe(8, 8), farbe(7, 7)              # ac7bee / a462e6
GOLD_HELL, GOLD = farbe(6, 0), farbe(6, 1)                    # fff6ac / ffde5a
KRONE = {farbe(6, 0), farbe(6, 1), farbe(6, 3), farbe(11, 3)}  # die vier Goldtöne
ATEM_ZEILE = 14
_yy, _xx = np.mgrid[0:sh, 0:sw]
_op = spr[..., 3] > 0
KLAUEN_L = _op & (_yy >= 19) & (_yy <= 20) & (_xx <= 6)       # untere Klauenzeilen der Hände
KLAUEN_R = _op & (_yy >= 19) & (_yy <= 20) & (_xx >= 11)


def grinsen(i):
    """0 = schief (Original), 1 = breit, 2 = Zähnegrinsen."""
    return [0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1][(i - 12) // 2] if 12 <= i < 36 else 0


def wischen(i, start):
    t = i - start
    return [1, 1, 1, 0, -1, -1, -1, 0][t] if 0 <= t < 8 else 0


def atmen(i):
    return 1 if math.sin(L.sinus(i, 24) - 0.6) > 0.5 else 0


def glanz(a, i):
    k = i - 36                                                # Glanzband x − y wandert von 3 bis 12
    if not 0 <= k < 10:
        return
    band = 3 + k
    for y in range(0, 4):
        for x in range(sw):
            if a[y, x, 3] and farbe(x, y) in KRONE:
                if x - y == band:
                    a[y, x] = (*GOLD_HELL, 255)
                elif x - y == band - 1:
                    a[y, x] = (*GOLD, 255)


def stern(f, i):
    """Kleiner Stern über der Kronenspitze (6|0), Mitte (6|−3) — zwischen Stern und Krone bleibt eine Zeile frei."""
    t = i - 44
    if not 0 <= t < 3:
        return
    cx, cy = PL + 6, PT - 3
    f[cy, cx] = (*GOLD_HELL, 255)
    if t < 2:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            f[cy + dy, cx + dx] = (*GOLD, 255)


def klauen(a, maske, dx):
    if not dx:
        return a
    teil, rest = L.trenne(a, maske)
    for y, x in zip(*np.nonzero(maske)):                      # freie Stelle in der Konturzeile bleibt dunkel
        if 0 < x < sw - 1 and farbe(x - 1, y) == SCHWARZ and farbe(x + 1, y) == SCHWARZ:
            rest[y, x] = (*SCHWARZ, 255)
    return L.zusammen(sh, sw, [(rest, 0, 0), (teil, dx, 0)])


def frame(i):
    a = spr.copy()
    g = grinsen(i)
    if g >= 1:
        a[11, 10] = (*EIS, 255)                               # rechter Mundwinkel hoch
    if g >= 2:
        a[11, 8] = a[11, 9] = (*WEISS, 255)                   # Zähne
        a[7, 11] = (*GESICHT_RAND, 255)                       # rechte Braue 1 px höher …
        a[8, 10] = (*WEISS, 255)                              # … das Auge darunter weiter offen
        a[6, 11] = a[7, 10] = (*SCHWARZ, 255)
    a = klauen(a, KLAUEN_L, wischen(i, 4))
    a = klauen(a, KLAUEN_R, -wischen(i, 22))
    glanz(a, i)
    f = L.platz(a, H, W, PL, PT)
    if atmen(i):
        f = TX.streck_zeile(f, PT + ATEM_ZEILE, 1)
    stern(f, i)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    assert all((f[PT + sh - 1] == frames[0][PT + sh - 1]).all() for f in frames), 'Unterkante bewegt sich'
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, extra={'kern': {'x': PL, 'y': PT, 'w': sw, 'h': sh}})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=8)
