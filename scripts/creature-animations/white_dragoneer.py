# -*- coding: utf-8 -*-
"""Idle-Animation für „White Dragoneer“ (Creature).

Quelle: src/white-dragoneer.png (30×26, vom Nutzer geschickt): grau-weißer Drache von vorn auf VIER Beinen; das große stachelige
Gebilde hinter dem Kopf ist sein SCHWANZ, der sich von hinten über den Rücken nach links oben wölbt.

Aufruf:   python3 white_dragoneer.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/white-dragoneer.png + .json

Was ist was (x/y im Sprite, Umriss (25,25,25)):
* Schwanz (hinter allem): alle Pixel mit y ≤ 7 oder (x ≤ 11 und y ≤ 14) — Bogen von rechts oben (Ansatz hinter dem Kopf, ~ (17, 8)) nach links
  bis zur Spitze (0, 11); Stacheln oben (11,0) (7,1) (12,1) (15,1) (19,1) und als Einzelpixel rechts (20,4) (22,6) (24,7).
* Kopf (x 12–25, y 8–18): weiße Stachelkrone (y 8–11), großes weißes Gesicht mit dem gelben Auge (19, 13–14), schwarze Punkte
  seitlich (Augen/Nüstern) und Nasenlöcher (16,18) (19,18).
* Rumpf (y 19–21) und vier Beine (ab y 22): außen die Hinterbeine (links x 8–13, rechts x 24–29), innen die Vorderbeine
  (links x 14–17, rechts x 20–23); weiße/hellgraue Krallen unten.

Ablauf (48 Frames à 80 ms; Frame 0 = Original):
* Schwanz schwingt auf und ab: jede Spalte links vom Ansatz (x 17) wandert senkrecht, der Ausschlag wächst zur Spitze (bis 2 px) und
  läuft als Welle zur Spitze hin (L.spalten_welle; Spalten bleiben ganz, die Stacheln zerfransen nicht); offene Kanten bekommen Umrisspixel.
* Atmen (2× je Loop): eine texturierte Zeile im Rumpf (y 20) wird eingefügt — Kopf und Schwanz heben sich 1 px, die Beine bleiben.
* Treten auf der Stelle (vier Beine, diagonal wie beim Traben): erst linkes Hinterbein + rechtes Vorderbein, dann rechtes Hinterbein
  + linkes Vorderbein heben sich je 1 px (zweimal je Loop).
* Blinzeln (Frames 20–22): das gelbe Auge schließt sich (dunkler 2-px-Strich).
"""
import math
import sys

import numpy as np

import anim_lib as L
import anim_textur as TX
import anim_tiere as T

N, MS = 48, 80
SLUG, KARTE = 'white-dragoneer', 'White Dragoneer'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 4, 3, 4, 2
H, W = sh + PT + PB, sw + PL + PR
UMRISS = (25, 25, 25)

yy, xx = np.mgrid[0:sh, 0:sw]
op = L.deckend(spr)
SCHWANZ = op & ((yy <= 7) | ((xx <= 11) & (yy <= 14)))
FUESSE = {                                             # (x0, x1) je Bein, ab Zeile 22
    'hl': (8, 13), 'vl': (14, 17), 'vr': (20, 23), 'hr': (24, 29),
}
BEIN_AB = 22
fuss_masken = {k: op & (yy >= BEIN_AB) & (xx >= a) & (xx <= b) for k, (a, b) in FUESSE.items()}
alle_fuesse = np.zeros_like(op)
for m in fuss_masken.values():
    alle_fuesse |= m
assert (op & (yy >= BEIN_AB) & ~alle_fuesse).sum() == 0, 'Beinpixel ohne Bein'
schwanz, rest = L.trenne(spr, SCHWANZ)
fuesse = {k: L.trenne(spr, m)[0] for k, m in fuss_masken.items()}
koerper = rest.copy()
koerper[alle_fuesse] = 0

_, _, REGEL = T.umriss_regeln(spr, [UMRISS])
PIVOT = (17 + PL, 8 + PT)                              # Schwanzansatz hinter dem Kopf (Leinwand)
AUGE = {(19, 13): (228, 233, 238), (18, 14): (0, 0, 0), (19, 14): (0, 0, 0)}
BLINZELN = range(20, 23)
TRITTE = {'hl': [(4, 8), (28, 32)], 'vr': [(4, 8), (28, 32)], 'hr': [(16, 20), (40, 44)], 'vl': [(16, 20), (40, 44)]}


def atmen(i):
    return 1 if math.sin(L.sinus(i, N / 2, -0.4)) > 0.35 else 0


def tritt(k, i):
    return any(a <= i < b for a, b in TRITTE[k])


def frame(i):
    f = L.leer(H, W)
    s = L.platz(schwanz, H, W, PL, PT)
    if i:                                             # offene Kanten des gebogenen Schwanzes schließen (liegt hinter dem Kopf)
        s = T.umriss_schliessen(L.spalten_welle(s, PIVOT[0], 2.4, L.sinus(i, N / 2), potenz=1.3, nur_rechts=False, lauf=1.2),
                                [UMRISS], REGEL)
    f = L.zusammen(H, W, [(s, 0, 0)])
    k = koerper.copy()
    if i in BLINZELN:
        for (x, y), c in AUGE.items():
            k[y, x] = (*c, 255)
    L.einsetzen(f, k, PL, PT)
    for name, fu in fuesse.items():
        a = L.platz(fu, H, W, PL, PT)
        if tritt(name, i):
            a = L.heben_unten(a, BEIN_AB + PT, 1)
        L.einsetzen(f, a, 0, 0)
    if atmen(i):
        f = TX.streck_zeile(f, 20 + PT, 1)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    L.pruefe(frames, quelle=spr)
    ys, xs = np.nonzero(op)
    kern = {'x': PL + 8, 'y': PT, 'w': 22, 'h': sh}      # Rumpf/Kopf/Beine ohne die Schwanzspitze links
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, face_x=PL + 18.5, extra={'kern': kern})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=8)
