# -*- coding: utf-8 -*-
"""Idle-Animation für „Klaus' Mom“ (Creature) — holt einmal pro Zug einen Decay Magic Spell aus Deck oder Ablage auf die Hand.

Quelle: der vom Nutzer gelieferte, korrekt isolierte Sprite (18×23, unverändert übernommen; pixelgleich mit dem Ausschnitt x 32–49,
y 19–41 der Kartenkunst `data/card-art/native/Klaus_Mom.png`): die Frau in Rot (von hinten, schwarzes Haar) mit der Bratpfanne in
ihrer erhobenen linken Hand → src/klaus-mom.png.

Aufruf:   python3 klaus_mom.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/klaus-mom.png + .json

Was ist was (x/y im 18×23-Sprite): Bratpfanne von vorn x 0–5, y 1–8 (dunkler Rand, graues Inneres mit roten Bratstückchen
x 2–4, y 3–4 (3 px breit, das rechte untere liegt in Ruhe unter dem Haar), Stiel x 2–4, y 6–8 hinunter zur Hand); erhobene linke Hand x 2–4, y 9–11; Haar x 1–15, y 0–14; rotes Oberteil
y 9–18; rechte Hand x 15–17, y 14–17; Hose/Schuhe y 19–22 (Unterkante = Fußsohlen = Ankerpunkt).

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original) — sie steht mit erhobener Bratpfanne da:
* Pfanne: im 12er-Takt wippt sie Pfanne samt Hand kurz 1 px hoch (dreimal je Loop), einmal je Loop holt sie 2 px aus und die
  Bratstückchen hüpfen dabei 1 px in der Pfanne hoch (frei gewordene Stellen: graues Pfanneninneres); die Hand wird an jeder
  Stufe bis zum Hub gezeichnet (samt ihrer rechten Kontur), so wächst der Arm mit: innen Haut, außen Kontur, kein Loch.
  Die Pfanne liegt HINTER dem Haar und ist vervollständigt (`VOLL`): ihr rechter Teil ist im Original vom Haar verdeckt; der rechte
  Rand ist der gespiegelte linke (Spiegelachse = Stiel, x 3), das verdeckte Innere graues Pfanneninneres. Hebt sie die Pfanne,
  rückt so die ganze Pfanne hinter dem Haar hervor statt einer Lücke.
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
INNEN = tuple(int(v) for v in spr[2, 1, :3])                 # graues Pfanneninneres
ESSEN = np.zeros((sh, sw), bool)
for x, y in [(2, 3), (3, 3), (4, 3), (2, 4), (3, 4)]:          # rote Bratstückchen in der Pfanne
    ESSEN[y, x] = True
ESSEN_VOLL = ESSEN.copy()
ESSEN_VOLL[4, 4] = True                                       # das Bratstück ist 3 px breit: (4, 4) liegt in Ruhe unter dem Haar
PFANNE = _op & (((_yy == 1) & (_xx <= 5)) | ((_yy >= 2) & (_yy <= 6) & (_xx <= 3)) | ESSEN | ((_yy == 2) & (_xx == 4))
                | ((_yy >= 7) & (_yy <= 8) & (_xx >= 2) & (_xx <= 4)))
HAND = _op & (((_yy >= 9) & (_yy <= 10) & (_xx >= 2) & (_xx <= 4)) | ((_yy == 11) & (_xx >= 2) & (_xx <= 3))
              | ((_yy == 10) & (_xx == 5)))                   # samt rechter Kontur (5, 10): wandert beim Heben mit
WERKZEUG = PFANNE | HAND
ACHSE = 3                                                     # Spiegelachse der Pfanne (Stiel)


def _volle_pfanne():
    """Die ganze Pfanne (x 0–6, y 1–8): sichtbare Pixel aus dem Original, rechts der gespiegelte linke Rand, innen grau."""
    v = np.zeros_like(spr)
    v[PFANNE] = spr[PFANNE]
    for y in range(1, 7):
        for x in range(0, ACHSE):
            xm = 2 * ACHSE - x
            if spr[y, x, 3] and not PFANNE[y, xm]:
                v[y, xm] = spr[y, x]                          # Rand gespiegelt
    for y in range(2, 6):
        for x in range(1, 2 * ACHSE):
            if not PFANNE[y, x]:
                v[y, x] = (*INNEN, 255)                       # verdecktes Inneres
    v[4, 4] = spr[3, 2]                                       # verdecktes Bratstück: punktsymmetrisch zu (2, 3), rot
    # In Ruhelage muss alles Ergänzte vom Haar verdeckt sein (Frame 0 = Original)
    neu = (v[..., 3] > 0) & ~PFANNE
    assert _op[neu].all(), 'ergänzte Pfanne ragt in Ruhelage unter dem Haar hervor'
    return v


VOLL = _volle_pfanne()
KOPF = _op & ~WERKZEUG & (_yy <= 3) & (_xx >= 5)             # obere Haarzeilen (Scheitel)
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
    dy = pfanne(i)
    pf = VOLL.copy()
    if dy <= -2:                                              # weit ausgeholt: die Bratstückchen hüpfen in der Pfanne
        essen = pf.copy()
        essen[~ESSEN_VOLL] = 0
        pf[ESSEN_VOLL] = (*INNEN, 255)
        L.einsetzen(pf, essen, 0, -1)
    f = L.leer(H, W)
    L.einsetzen(f, pf, PL, PT + dy)                           # die ganze Pfanne hinter dem Haar …
    L.einsetzen(f, a, PL, PT)                                 # … davor die Figur …
    hand = werkzeug.copy()
    hand[~HAND] = 0
    for d in range(0, dy - 1, -1):                            # … die Hand an jeder Stufe bis zum Hub: der Arm wächst mit (Haut
        L.einsetzen(f, hand, PL, PT + d)                      #    innen, Kontur außen), statt Löcher oder Konturreste zu lassen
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
