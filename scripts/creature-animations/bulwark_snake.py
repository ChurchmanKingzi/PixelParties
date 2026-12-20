# -*- coding: utf-8 -*-
"""Idle-Animation für „Bulwark Snake“ — eine riesige Schlange aus Felsbrocken: langsam, schwer, mit Gravitas.

Quelle: der vom Nutzer gelieferte Sprite (62×59, unverändert) → src/bulwark-snake.png.

Aufruf:   python3 bulwark_snake.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/bulwark-snake.png + .json

Was ist was (x/y im 62×59-Sprite): Kopf oben links, Blick nach links (Auge orange (11|12–13), Nüstern (1|16), (4|16)), offenes
Maul mit oberen Fangzähnen (1|19–22), (6|19–22); der Unterkiefer läuft schräg vom Gelenk (≈ 16|20) nach links unten bis (5|28),
untere Fangzähne (5|23–25), (7|23–25). Der Hals steigt aus dem Körperring (x 18–38, y 13–42), der Ring liegt unten (y 43–58),
rechts biegt sich der Schwanz hoch (x 45–61, y 25–42). Unterkante = Boden = Ankerpunkt. Waagerechter Mittelpunkt (anchorX/faceX)
ist die Mitte des Sprites, nicht der Kopf (Spielgestalter).

Ablauf (48 Frames à 100 ms = 4,8 s; Frame 0 = Original) — schwer und langsam:
* Hals: wiegt sich gemächlich hin und her — Kopf samt Kiefer als festes Stück bis 2 px, darunter biegt sich der Hals bis zum
  Ansatz (Zeile 33), der Versatz nimmt dort gleichmäßig ab.
* Drohen: einmal je Loop reckt sie den Kopf 1 px höher (eine Halszeile wird texturiert eingefügt) und öffnet das Maul: der
  Unterkiefer dreht sich starr um sein Gelenk (17|21) auf (Spitze 1, dann 2 px tiefer), hält, und schließt sich wieder.
* Atmen: einmal je Loop hebt sich der ganze Leib schwer um 1 px (eine Zeile im Körperring wird texturiert eingefügt).
* Schwanz: wiegt sich gegenläufig zum Hals (1 px an der Spitze).
* Die Unterkante bewegt sich nie.
"""
import math
import sys

import numpy as np

import anim_flieger as F
import anim_lib as L
import anim_textur as TX

N, MS = 48, 100
SLUG, KARTE = 'bulwark-snake', 'Bulwark Snake'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 4, 3, 4, 2
H, W = sh + PT + PB, sw + PL + PR

_yy, _xx = np.mgrid[0:sh, 0:sw]
_op = spr[..., 3] > 0
HALS_BIS = 33                                                 # Halsansatz: darunter bewegt sich nichts
HALS = _op & (_xx < 44) & (_yy <= HALS_BIS)                   # Kopf + Hals
KIEFER = HALS & (_yy >= 21) & (_yy <= 28) & (_xx <= 17) & ~(((_xx == 1) | (_xx == 6)) & (_yy <= 22))  # Unterkiefer ohne obere Fänge
KOPF_BIS = 28                                                 # bis hier (Kopf samt Kiefer) schwingt alles als festes Stück
SCHWANZ = _op & (_xx >= 44) & (_yy <= 42)
GELENK_X, GELENK_Y = 17, 21                                   # Kiefergelenk
KIEFER_WINKEL = {1: 4.5, 2: 9.0}                              # Grad: Kieferspitze (12 px vom Gelenk) ≈ 1 bzw. 2 px tiefer
RECK_ZEILE = 30                                               # Halszeile, die beim Recken eingefügt wird
ATEM_ZEILE = 50                                               # Zeile im Körperring


def wiegen(i):
    return L.sinus(i, N)                                      # sin = 0 in Frame 0


def hals_wiegen(a, i, amp=2):
    """Kopf und Kiefer (bis KOPF_BIS) rücken als festes Stück um round(amp·sin) zur Seite, darunter nimmt der Versatz bis zum
    Halsansatz gleichmäßig ab (nur dort biegt sich der Hals; Fangzähne bleiben gerade)."""
    s = amp * math.sin(wiegen(i))
    out = L.leer(*a.shape[:2])
    for y in range(a.shape[0]):
        yy = y - PT
        if yy <= KOPF_BIS:
            k = 1.0
        elif yy < HALS_BIS:
            k = (HALS_BIS - yy) / (HALS_BIS - KOPF_BIS)
        else:
            k = 0.0
        out[y] = np.roll(a[y], int(round(s * k)), axis=0)
    return out


FANG_UNTEN = [(5, 23, 25), (7, 23, 25)]                        # untere Fangzähne: Spalte, oberste und unterste Zeile


def kiefer_auf(kiefer, w):
    """Unterkiefer starr um das Gelenk drehen. Die 1 px dünnen unteren Fangzähne würde die Drehung zerfasern: sie werden vorher
    herausgenommen und danach senkrecht wieder auf die gedrehte Stelle ihres Fußpunkts (Zeile darunter) gesetzt."""
    k = kiefer.copy()
    faenge = []
    for x, y0, y1 in FANG_UNTEN:
        faenge.append((x, y0, y1, [k[y, x].copy() for y in range(y0, y1 + 1)]))
        k[y0:y1 + 1, x] = 0
    k = F.drehen(k, GELENK_X, GELENK_Y, w, glatt=True)
    c, s_ = math.cos(w), math.sin(w)
    for x, y0, y1, pix in faenge:
        dx, dy = x - GELENK_X, (y1 + 1) - GELENK_Y           # Fußpunkt des Zahns
        fx = int(math.floor(GELENK_X + dx * c - dy * s_ + 0.5))
        fy = int(math.floor(GELENK_Y + dx * s_ + dy * c + 0.5))
        for j, p in enumerate(pix):
            k[fy - (y1 - y0 + 1) + j, fx] = p
    return k


def drohen(i):
    """(Maul offen 0–2 px an der Kieferspitze, Kopf gereckt 0/1)."""
    t = i - 18
    if not 0 <= t < 16:
        return 0, 0
    maul = [0, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 0, 0, 0][t]
    reck = 1 if 1 <= t < 14 else 0
    return maul, reck


def atmen(i):
    return 1 if 4 <= i < 14 else 0


def frame(i):
    hals, rest = L.trenne(spr.copy(), HALS)
    schwanz, rest = L.trenne(rest, SCHWANZ)
    maul, reck = drohen(i)
    if maul:
        kiefer, hals = L.trenne(hals, KIEFER)
        kiefer = kiefer_auf(kiefer, -math.radians(KIEFER_WINKEL[maul]))
        hals = L.zusammen(sh, sw, [(hals, 0, 0), (kiefer, 0, 0)])
    hals = L.platz(hals, H, W, PL, PT)
    if reck:
        hals = TX.streck_zeile(hals, PT + RECK_ZEILE, 1)
    if i:
        hals = hals_wiegen(hals, i)
        schwanz_f = L.zeilen_welle(L.platz(schwanz, H, W, PL, PT), PT + 42, 1, wiegen(i) + math.pi)
    else:
        schwanz_f = L.platz(schwanz, H, W, PL, PT)
    f = L.platz(rest, H, W, PL, PT)
    L.einsetzen(f, schwanz_f, 0, 0)
    L.einsetzen(f, hals, 0, 0)
    if atmen(i):
        f = TX.streck_zeile(f, PT + ATEM_ZEILE, 1)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    assert all((f[PT + sh - 1] == frames[0][PT + sh - 1]).all() for f in frames), 'Unterkante bewegt sich'
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    mitte = PL + sw / 2                                       # Spielgestalter: Mittelpunkt = Mitte des Sprites (x), nicht zwischen den Augen
    L.speichern(SLUG, KARTE, frames, MS, prev, face_x=mitte, extra={'kern': {'x': PL, 'y': PT, 'w': sw, 'h': sh}, 'anchorX': mitte})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=4)
