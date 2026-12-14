# -*- coding: utf-8 -*-
"""Idle-Animation für „Salt Shark“ (Creature).

Quelle: src/salt-shark.png (35×12, vom Nutzer geschickt): ein Hai, der durch Salz/Sand schwimmt — man sieht nur die graue Rückenflosse
(links, x 1–10, y 0–9) und rechts eine dunkle Kante seines Rückens (x 26–34, y 9), darunter den Körper als dunklen Schatten im Salz
(y 10–11, im Original halbtransparent: Alpha 198 bzw. 97).

Aufruf:   python3 salt_shark.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/salt-shark.png + .json

Alpha nur 0/255 (Pixelart): der kräftige Schatten (Alpha ≥ 100, Zeile 10) wird deckend; der schwache (Alpha < 100, Zeile 11) wird als
2×2-Schachbrett-Dither gezeichnet — das Raster hängt an der Leinwand (am Salz), nicht am Hai, damit es beim Schwimmen nicht flimmert.

Ablauf (96 Frames à 50 ms = 4,8 s; Frame 0 = Ruhelage):
* Schwimmen: der ganze Hai gleitet vor und zurück (bis 6 px, eine Welle je Loop), als zöge er durch das Salz — viele kurze Frames,
  damit die Pixelschritte dicht aufeinander folgen (flüssig).
* Die Flosse taucht dabei zweimal je Loop 1 px ins Salz ein und wieder auf (was unter die Salzlinie rutscht, verschwindet hinter dem
  Schatten). Die dunkle Außenkante des Rückens rechts (x 26–34, y 9) taucht nie ein und bleibt immer sichtbar.
"""
import math
import sys

import numpy as np

import anim_lib as L

N, MS = 96, 50
SLUG, KARTE = 'salt-shark', 'Salt Shark'
roh = L.lade(SLUG)
sh, sw = roh.shape[:2]
PL, PR, PT, PB = 8, 8, 3, 2
H, W = sh + PT + PB, sw + PL + PR

voll = roh[..., 3] == 255
stark = (roh[..., 3] >= 100) & ~voll
schwach = (roh[..., 3] > 0) & (roh[..., 3] < 100)
spr = roh.copy()
spr[..., 3] = np.where(roh[..., 3] > 0, 255, 0)
FLOSSE_BIS = 12                                       # Flosse x ≤ 12; rechts davon die Außenkante des Rückens (taucht nie ein)
flosse, _ = L.trenne(spr, voll & (np.arange(sw)[None, :] <= FLOSSE_BIS))
kante, _ = L.trenne(spr, voll & (np.arange(sw)[None, :] > FLOSSE_BIS))
schatten, _ = L.trenne(spr, stark)
schleier, _ = L.trenne(spr, schwach)


def versatz(i):
    return int(round(6 * math.sin(L.sinus(i, N))))


def eintauchen(i):
    return 1 if math.sin(L.sinus(i, N / 2, -math.pi / 2)) > 0.6 else 0


def frame(i):
    dx, dy = versatz(i), eintauchen(i)
    f = L.leer(H, W)
    L.einsetzen(f, flosse, PL + dx, PT + dy)
    s = L.leer(H, W)
    L.einsetzen(s, schleier, PL + dx, PT)
    yy, xx = np.mgrid[0:H, 0:W]
    s[(xx + yy) % 2 == 1] = 0                            # Dither, am Salz verankert
    L.einsetzen(f, s, 0, 0)
    L.einsetzen(f, schatten, PL + dx, PT)                # Schatten: verdeckt, was von der Flosse ins Salz taucht
    L.einsetzen(f, kante, PL + dx, PT)                   # Außenkante rechts immer sichtbar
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
