# -*- coding: utf-8 -*-
"""Idle-Animation für „Hook-Up Haunting“ (Creature).

Quelle: src/hook-up-haunting.png (30×40, vom Nutzer geschickt): rosa Geistermädchen mit herzförmigem Haarschopf, blauem
Matrosenkleid, verschränkt herabhängenden Armen und einer Geisterschleppe statt Beinen; dazu vier kleine rosa Herzen
(5 Pixel, (235,173,220)/(239,210,241)/(236,138,189)) frei um die Figur — sie sind PARTIKEL, kein Teil des Körpers.

Aufruf:   python3 hook_up_haunting.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/hook-up-haunting.png + .json

Was ist was (x/y im Sprite):
* Herzen: (4–6, 7–9), (22–24, 4–6), (0–2, 18–20), (27–29, 17–19) — werden entfernt und als Partikel neu gezeichnet.
* Linke Hand (7–8, 23–25) am Haarrand, rechte Hand (15–17, 24–26) vor dem Kleid; die Unterarme bleiben fest.
* Schleppe: ab Zeile 32 (unter dem dunklen Kleidsaum in Zeile 31) bis zur Spitze (20, 39).

Ablauf (48 Frames à 90 ms; Frame 0 = Ruhefigur ohne Herzen):
* Schweben: der ganze Geist steigt und sinkt (2 Wellen je Loop, bis 2 px).
* Schleppe wabert: jede Zeile ab 32 schwingt waagerecht, der Ausschlag wächst zur Spitze hin (bis 2 px), die Welle läuft
  nach unten durch (Nachlauf); benachbarte Zeilen unterscheiden sich höchstens um 1 px (keine Lücke im Umriss).
* Arme: die Hände wippen gegeneinander 1 px auf und ab (der Bewegung leicht nachlaufend); was sie freigeben, wird aus
  einer Unterlage (Haarsträhne bzw. Kleidmuster, gleiche Schachbrett-Phase) gefüllt.
* Blinzeln: die rosa Augenpixel (13,18)/(16,18) schließen sich einmal je Loop für 3 Frames (Hautfarbe).
* Herzen: entstehen als Partikel (1 Pixel → ganzes Herz), steigen langsam auf und vergehen wieder (Herz → 1 Pixel → weg).
  Neben den vier Originalplätzen gibt es zwei zusätzliche. Höchstens drei sind gleichzeitig sichtbar, nie alle vier
  Originalherzen, zwischendurch gar keins. Sie halten immer mindestens 1 px Abstand zur Figur.
"""
import math
import sys

import numpy as np

import anim_lib as L

N, MS = 48, 90
SLUG, KARTE = 'hook-up-haunting', 'Hook-Up Haunting'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 3, 3, 6, 4                      # Leinwandrand (Herzen außen, Schweben oben/unten)
H, W = sh + PT + PB, sw + PL + PR


def rgb(h):
    return tuple(int(h[k:k + 2], 16) for k in (0, 2, 4))


A, B, C, D, E = rgb('c04679'), rgb('ebaddc'), rgb('efd2f1'), rgb('ec8abd'), rgb('e775a6')
J, F, G, HH, I = rgb('311800'), rgb('f6bd7b'), rgb('f6cd8b'), rgb('ffe6d5'), rgb('cf6470')

# --- Herzen abtrennen ------------------------------------------------------------------------------------------------
HERZEN = [(4, 7), (22, 4), (0, 18), (27, 17)]                # linke obere Ecke des 3×3-Felds
HERZ = [(0, 0, B), (2, 0, C), (0, 1, D), (1, 1, B), (2, 1, D), (1, 2, D)]
herz_maske = np.zeros((sh, sw), bool)
for hx, hy in HERZEN:
    for dx, dy, c in HERZ:
        assert tuple(int(v) for v in spr[hy + dy, hx + dx, :3]) == c and spr[hy + dy, hx + dx, 3], (hx, hy, dx, dy)
        herz_maske[hy + dy, hx + dx] = True
koerper = spr.copy()
koerper[herz_maske] = 0
assert not koerper[herz_maske].any()

# --- Hände und Unterlage ---------------------------------------------------------------------------------------------
HAND_L = [(7, 23), (8, 23), (7, 24), (8, 24), (7, 25), (8, 25)]
HAND_R = [(15, 24), (16, 24), (15, 25), (16, 25), (17, 25), (15, 26), (16, 26)]
for x, y in HAND_L + HAND_R:
    assert koerper[y, x, 3]
unter = koerper.copy()                           # was unter den Händen läge
hand = set(HAND_L + HAND_R)
for x, y in HAND_L + HAND_R:
    for k in (2, -2, 4, -4):                      # gleiche Schachbrett-Phase, nicht selbst Hand
        if (x, y + k) not in hand and 0 <= y + k < sh and koerper[y + k, x, 3]:
            unter[y, x] = koerper[y + k, x]
            break
    else:
        raise AssertionError((x, y))
unter[23:26, 7] = (*A, 255)                       # Haarumriss links durchgehend

AUGEN = [(13, 18), (16, 18)]
BLINZELN = range(30, 33)
SCHLEPPE_AB = 32


def bob(i):
    return -int(round(1.6 * math.sin(L.sinus(i, N / 2))))          # 2 Wellen je Loop, bis 2 px (nach oben = -)


def hand_dy(i, seite):
    s = math.sin(L.sinus(i, N / 4, -0.9 if seite < 0 else -0.9 + math.pi))
    return 1 if s > 0.55 else (-1 if s < -0.55 else 0)


def schleppe_dx(i, y):
    t = (y - SCHLEPPE_AB + 1) / (sh - SCHLEPPE_AB)                 # 0..1 zur Spitze
    return 2.2 * t ** 1.1 * math.sin(L.sinus(i, N / 3, -0.7 * (y - SCHLEPPE_AB)))


def koerper_pose(i):
    k = unter.copy()
    for pts, seite in ((HAND_L, -1), (HAND_R, 1)):
        dy = hand_dy(i, seite)
        for x, y in pts:
            k[y + dy, x] = koerper[y, x]
    if i in BLINZELN:
        for x, y in AUGEN:
            k[y, x] = (*HH, 255)
    # Schleppe: Zeilen versetzen (benachbarte Zeilen höchstens 1 px Unterschied)
    out = np.zeros_like(k)
    out[:SCHLEPPE_AB] = k[:SCHLEPPE_AB]
    prev = 0
    for y in range(SCHLEPPE_AB, sh):
        d = int(round(schleppe_dx(i, y)))
        d = max(prev - 1, min(prev + 1, d))
        prev = d
        xs = np.nonzero(k[y, :, 3])[0]
        for x in xs:
            out[y, x + d] = k[y, x]
    return out


# --- Herz-Partikel ---------------------------------------------------------------------------------------------------
# (Ort x, y der 3×3-Ecke, Start-Frame, Lebensdauer); Ort 0–3 = Originalplätze, 4–5 zusätzlich
PARTIKEL = [
    (22, 4, 0, 16), (0, 18, 6, 14), (4, 7, 14, 16), (25, 27, 20, 12),
    (27, 17, 26, 14), (1, 29, 32, 10),                     # Frame 42–47: gar kein Herz
]


def herz_stufe(t, n):
    """0 = ein Pixel (entsteht/vergeht), 1 = ganzes Herz, None = unsichtbar."""
    if t < 0 or t >= n:
        return None
    return 0 if t < 2 or t >= n - 2 else 1


def herzen(f, i, dy_koerper):
    belegt = np.zeros(f.shape[:2], bool)
    m = f[..., 3] > 0
    nah = m.copy()
    nah[1:] |= m[:-1]; nah[:-1] |= m[1:]; nah[:, 1:] |= nah[:, :-1].copy(); nah[:, :-1] |= nah[:, 1:].copy()
    sichtbar = 0
    for hx, hy, s, n in PARTIKEL:
        t = (i - s) % N
        st = herz_stufe(t, n)
        if st is None:
            continue
        sichtbar += 1
        steig = t // 5                              # langsam aufsteigen
        ox, oy = hx + PL, hy + PT - steig
        pts = [(1, 1, B)] if st == 0 else HERZ
        for dx, dy, c in pts:
            x, y = ox + dx, oy + dy
            assert not nah[y, x] and not belegt[y, x], f'Herz berührt die Figur (Frame {i}, {hx},{hy})'
            f[y, x] = (*c, 255)
            belegt[y, x] = True
    return sichtbar


def frame(i):
    f = L.leer(H, W)
    dy = bob(i)
    L.einsetzen(f, koerper_pose(i), PL, PT + dy)
    herzen(f, i, dy)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    zahl = []
    for i in range(N):
        g = L.leer(H, W); L.einsetzen(g, koerper_pose(i), PL, PT + bob(i)); zahl.append(herzen(g, i, 0))
    print('Herzen je Frame:', zahl)
    assert max(zahl) <= 3 and min(zahl) == 0
    rest = L.leer(H, W); L.einsetzen(rest, koerper, PL, PT)
    assert (frame(0)[..., 3] > 0).sum() >= 0
    L.pruefe(frames, quelle=spr)
    ys, xs = np.nonzero(koerper[..., 3])
    kern = {'x': int(xs.min()) + PL, 'y': int(ys.min()) + PT, 'w': int(xs.max() - xs.min() + 1), 'h': int(ys.max() - ys.min() + 1)}
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, face_x=kern['x'] + kern['w'] / 2, extra={'kern': kern})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=8)
