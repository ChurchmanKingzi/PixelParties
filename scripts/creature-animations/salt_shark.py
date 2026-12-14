# -*- coding: utf-8 -*-
"""Idle-Animation für „Salt Shark“ (Creature).

Quelle: src/salt-shark.png (35×12, vom Nutzer geschickt): ein Hai, der durch Salz/Sand schwimmt — man sieht nur die graue Rückenflosse
(links, x 1–10, y 0–9) und rechts eine dunkle Kante seines Rückens (x 26–34, y 9), darunter den Körper als dunklen Schatten im Salz
(y 10–11, im Original halbtransparent: Alpha 198 bzw. 97).

Aufruf:   python3 salt_shark.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/salt-shark.png + .json

Alpha nur 0/255 (Pixelart): der kräftige Schatten (Alpha ≥ 100, Zeile 10) wird deckend; der schwache (Alpha < 100, Zeile 11) wird als
2×2-Schachbrett-Dither gezeichnet — das Raster hängt am Hai (bewegt sich starr mit, kein Flimmern).

Ablauf (82 Frames à 40 ms = 3,3 s; Frame 0 = Ruhelage):
* Schwimmen: der ganze Hai gleitet vor und zurück (bis 6 px). Die Pixelschritte kommen in GLEICHMÄSSIGEM Takt (alle 3 Frames = 120 ms
  ein Pixel), nur an den Wendepunkten etwas langsamer (4 Frames) mit kurzem Halt — gleichmäßige Schritte wirken flüssig, ein
  Sinus-Verlauf dagegen gibt unregelmäßige Abstände (abgehackt).
* Abtauchen: an den Wendepunkten taucht der GANZE Hai (Flosse, Rückenkante und Schatten zusammen) 1 px tiefer ins Salz und kommt auf
  dem Weg zurück wieder hoch; die Außenkante rechts bleibt dabei immer sichtbar.
"""
import math
import sys

import numpy as np

import anim_lib as L

MS = 40
SLUG, KARTE = 'salt-shark', 'Salt Shark'
roh = L.lade(SLUG)
sh, sw = roh.shape[:2]
PL, PR, PT, PB = 8, 8, 3, 3
H, W = sh + PT + PB, sw + PL + PR

voll = roh[..., 3] == 255
stark = (roh[..., 3] >= 100) & ~voll
schwach = (roh[..., 3] > 0) & (roh[..., 3] < 100)
spr = roh.copy()
spr[..., 3] = np.where(roh[..., 3] > 0, 255, 0)
koerper, _ = L.trenne(spr, voll)
schatten, _ = L.trenne(spr, stark)
schleier, _ = L.trenne(spr, schwach)
yy_, xx_ = np.mgrid[0:sh, 0:sw]
schleier[(xx_ + yy_) % 2 == 1] = 0                     # Dither, am Hai verankert

# Weg: halbe Runde von -6 nach +6 (Wendepunkte langsamer), dann zurück; Start bei 0
_HIN = [-6] * 3 + [-5] * 4 + [p for p in range(-4, 5) for _ in range(3)] + [5] * 4 + [6] * 3
_RUNDE = _HIN + _HIN[::-1]
_START = _HIN.index(0)
WEG = _RUNDE[_START:] + _RUNDE[:_START]
N = len(WEG)


def versatz(i):
    return WEG[i % N]


def eintauchen(i):
    return 1 if abs(WEG[i % N]) >= 5 else 0


def frame(i):
    dx, dy = versatz(i), eintauchen(i)
    f = L.leer(H, W)
    for e in (schleier, schatten, koerper):              # der ganze Hai starr: dx vor/zurück, dy abtauchen
        L.einsetzen(f, e, PL + dx, PT + dy)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    print('Versatz:', [versatz(i) for i in range(N)])
    print('Eintauchen:', [eintauchen(i) for i in range(N)])
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev)
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=8, scale=8)
