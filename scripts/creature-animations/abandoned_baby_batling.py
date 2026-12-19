# -*- coding: utf-8 -*-
"""Idle-Animation für „Abandoned Baby Batling“ (Creature) — ein verstoßenes Fledermausbaby, das kopfüber von der Decke hängt.

Quelle: der vom Nutzer gelieferte Sprite (11×16, unverändert) → src/abandoned-baby-batling.png.

Aufruf:   python3 abandoned_baby_batling.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/abandoned-baby-batling.png + .json

Was ist was (x/y im 11×16-Sprite, kopfüber): Krallenfüße oben (Zeile 0, x 2/4/6/8) = Ankerpunkt; gefaltete Flügel an den Seiten
(x 0–1 und 9–10, y 1–7); Kopf unten: blutige Fangzähne (weiß (3|10), (7|10) mit dunkelroten Spitzen (3|9), (7|9)), verweinte
türkise Augen (4|12), (6|12), Ohren nach unten (x 2–3 und 7–8 bis Zeile 15).

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original):
* Pendeln: es schwingt langsam an seinen Füßen hin und her (Scherung: oben 0, unten bis 1 px).
* Schluchzen: zweimal je Loop zieht es die Flügel an (die Flügel rücken samt ihrer dunklen
  Kontur 1 px nach innen — die Kontur bleibt immer geschlossen) und der Körper streckt sich 1 px nach unten.
* Tränen (hell türkis, die Augenfarbe): je Auge zweimal je Loop rinnt ein Tropfen übers Gesicht nach unten (2 px lang, 1 px je
  2 Frames), löst sich unter dem Kopf und fällt beschleunigt.
* Blut (dunkelrot, die Farbe der Zahnspitzen): je Fangzahn einmal je Loop rinnt ein Tropfen von der Zahnspitze übers Gesicht und
  das Ohr hinunter, löst sich und fällt.
* Die Krallenfüße (Zeile 0) sind der Ankerpunkt und bewegen sich nie.
"""
import math
import sys

import numpy as np

import anim_lib as L
import anim_textur as TX

N, MS = 48, 80
SLUG, KARTE = 'abandoned-baby-batling', 'Abandoned Baby Batling'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 3, 3, 2, 12
H, W = sh + PT + PB, sw + PL + PR

TRAENE = tuple(int(v) for v in spr[12, 4, :3])                # hell türkis (Augen)
BLUT = tuple(int(v) for v in spr[9, 3, :3])                   # dunkelrot (Zahnspitzen)
_yy, _xx = np.mgrid[0:sh, 0:sw]
FLUEGEL_ZEILEN = range(1, 8)                                  # Zeilen der gefalteten Flügel (außen x 0 und x 10 = Kontur)
STRECK_ZEILE = 5                                              # Rumpfzeile weit weg von den roten Zahnspitzen (sonst mischt die Textur Rot ein)

# Tropfen: (Start-Frame, Spalte, erste Zeile auf dem Gesicht, letzte Zeile auf dem Körper, Farbe)
TROPFEN = [
    (2, 4, 13, 14, TRAENE), (26, 4, 13, 14, TRAENE),          # linkes Auge
    (14, 6, 13, 14, TRAENE), (38, 6, 13, 14, TRAENE),         # rechtes Auge
    (8, 3, 11, 15, BLUT),                                     # linker Fangzahn
    (30, 7, 11, 15, BLUT),                                    # rechter Fangzahn
]
FALL = [0, 1, 2, 4, 6, 9]                                     # Fallweg unter dem Kopf je Frame (beschleunigt)


def pendel(i):
    return 1.2 * math.sin(L.sinus(i, N))


def versatz(i, y):
    return int(round(pendel(i) * y / (sh - 1)))


def schluchzen(i):
    return (i % 24) in (18, 19, 20)


def tropfen(i):
    """Liefert (auf_koerper, fallend): Pixel (x, y, farbe) auf dem Körper (bewegen sich mit) bzw. frei fallend (Leinwand-Zeilen
    relativ zum Sprite, Spalte schon mit Pendelversatz beim Ablösen)."""
    auf, fall = [], []
    for start, x, y0, y1, farbe in TROPFEN:
        t = (i - start) % N
        lauf = 2 * (y1 - y0 + 1)                              # 1 px je 2 Frames über den Körper
        if t < lauf:
            kopf = y0 + t // 2
            for y in (kopf - 1, kopf):
                if y0 <= y <= y1:
                    auf.append((x, y, farbe))
        else:
            k = t - lauf
            if k < len(FALL):
                los = (start + lauf) % N
                fall.append((x + versatz(los, y1 + 1), y1 + 1 + FALL[k], farbe))
    return auf, fall


def frame(i):
    a = spr.copy()
    auf, fall = tropfen(i)
    for x, y, farbe in auf:
        a[y, x] = (*farbe, 255)
    if schluchzen(i):
        for y in FLUEGEL_ZEILEN:                              # Flügel anziehen: Außenkontur 1 px nach innen, nichts fehlt
            if spr[y, 0, 3]:
                a[y, 1] = spr[y, 0]
                a[y, 0] = 0
            if spr[y, sw - 1, 3]:
                a[y, sw - 2] = spr[y, sw - 1]
                a[y, sw - 1] = 0
    f = L.platz(a, H, W, PL, PT)
    if schluchzen(i):
        f = TX.streck_unten(f, PT + STRECK_ZEILE, 1)
    if i:
        for y in range(H):                                    # Pendeln: jede Zeile nach ihrem Abstand zu den Füßen versetzt
            f[y] = np.roll(f[y], versatz(i, max(0, y - PT)), axis=0)
    for x, y, farbe in fall:
        if f[PT + y, PL + x, 3] == 0:
            f[PT + y, PL + x] = (*farbe, 255)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    assert all((f[PT] == frames[0][PT]).all() for f in frames), 'Krallenfüße bewegen sich'
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, extra={'kern': {'x': PL, 'y': PT, 'w': sw, 'h': sh}})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=10)
