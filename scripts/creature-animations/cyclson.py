# -*- coding: utf-8 -*-
"""Idle-Animation für „Cyclson“ (Creature, Lv 1) — ein brauner Stier auf zwei Speichenrädern statt Beinen, mit rotem Auge und
brennendem Schwanz.

Quelle: Es gibt keinen eigenen Sprite; er ist aus der Kartenkunst `data/card-art/native/Cyclson.png` (76×51, ohne Alpha, verrauscht:
388 Farben) ausgeschnitten: grüne Pixel (g > r + 12 und g > b + 5) sind Hintergrund, die Figur ist die größte zusammenhängende
Nicht-Grün-Fläche (Körper, Räder, Schwanzflamme; Blumen/Gras der Karte sind eigene Flächen und fallen weg); die Farben sind zu
11 Quellfarben zusammengefasst (jede Farbe auf die häufigste Farbe ihrer Gruppe, Abstand < 26), Ausschnitt x 6–45, y 6–35.
Ergebnis: src/cyclson.png (40×30). Durch die Speichen sieht man hindurch (dort war Hintergrund).

Aufruf:   python3 cyclson.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/cyclson.png + .json

Was ist was (x/y im 40×30-Sprite): Hinterrad Mitte (9 | 24), Vorderrad Mitte (31 | 22), Radius 5, je 8 Speichen (183,193,182),
schwarzer Reifen; Kopf rechts mit Horn (244,206,174) und rotem Auge (248,56,10)/(165,18,0) bei (35, 8–9); Nase vorn rechts
(~38, 12); Schwanz links mit Flamme (253,165,20)/(248,56,10) bei (0–2, 23–25).

Ablauf (48 Frames à 70 ms = 3,4 s; Frame 0 = Ruhepose, Räder schon neu gezeichnet):
* Frame 0–11, Leerlauf: der Körper wippt auf den Rädern (Federung, 1 px), die Schwanzflamme flackert.
* Frame 12–23, Aufheulen: das Hinterrad dreht durch (schnell, auf der Stelle), hinter ihm stieben Staubwölkchen nach hinten weg,
  die Schwanzflamme faucht lang nach hinten.
* Frame 24–35, Vorschnellen: er ruckt 3 px nach vorn und rollt wieder zurück, beide Räder drehen sich passend zum Weg.
* Frame 36–47, Schnauben: aus der Nase pufft zweimal Dampf, das rote Auge glüht auf.
Die Räder werden jedes Frame neu gezeichnet (Reifen, 8 Speichen unter dem Drehwinkel, Nabe); Körper und Beine liegen darüber.
"""
import math
import sys

import numpy as np

import anim_lib as L

N, MS = 48, 70
SLUG, KARTE = 'cyclson', 'Cyclson'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 9, 8, 6, 2
H, W = sh + PT + PB, sw + PL + PR

SCHWARZ, SPEICHE = (0, 1, 0), (181, 193, 182)
ERDE, ERDE_D, HELL = (80, 48, 1), (112, 67, 2), (244, 206, 174)
ROT, ROT_D, GLUT = (248, 56, 10), (165, 18, 0), (253, 165, 20)
RAEDER = [(9.0, 24.0), (31.0, 22.0)]
R = 5.0


def farbe(a, x, y):
    return tuple(int(v) for v in a[y, x, :3])


# Körper = Sprite ohne die Radpixel (Speichen; Reifen und Nabe in der unteren Radhälfte); bleibt über dem neu gezeichneten Rad
KOERPER = spr.copy()
for cx, cy in RAEDER:
    for y in range(sh):
        for x in range(sw):
            if not spr[y, x, 3]:
                continue
            d = math.hypot(x - cx, y - cy)
            if d <= R + 0.5 and (farbe(spr, x, y) == SPEICHE or (farbe(spr, x, y) == SCHWARZ and y > cy - 2)):
                KOERPER[y, x] = 0
FLAMME = [(x, y) for y in range(20, 27) for x in range(0, 4) if spr[y, x, 3] and farbe(spr, x, y) in (GLUT, ROT)]
AUGE = [(35, 8), (35, 9)]


def rad(f, cx, cy, winkel):
    """Reifen (schwarz), 8 Speichen unter `winkel`, Nabe; nur auf freie Pixel."""
    for y in range(int(cy - R - 1), int(cy + R + 2)):
        for x in range(int(cx - R - 1), int(cx + R + 2)):
            dx, dy = x - cx, y - cy
            d = math.hypot(dx, dy)
            if d > R + 0.5:
                continue
            if d > R - 0.7:
                c = SCHWARZ
            elif d < 0.8:
                c = SCHWARZ
            else:
                a = math.atan2(dy, dx) - winkel
                k = (a % (math.pi / 4))
                k = min(k, math.pi / 4 - k)
                if k * d > 0.55:
                    continue
                c = SPEICHE
            if 0 <= y < H and 0 <= x < W:
                f[y, x] = (*c, 255)


def ablauf(i):
    """(x-Versatz, Federung, Winkel Hinterrad, Winkel Vorderrad)."""
    if i < 12:                                                # Leerlauf
        return 0, (1 if i % 6 in (2, 3) else 0), 0.0, 0.0
    if i < 24:                                                # Aufheulen: Hinterrad dreht durch
        t = i - 12
        return 0, (1 if t % 2 else 0), -0.55 * t * (1 + t / 12), 0.0
    if i < 36:                                                # Vorschnellen und zurückrollen
        t = i - 24
        weg = [0, 1, 2, 3, 3, 3, 3, 2, 2, 1, 1, 0][t]
        return weg, 0, -weg / R, -weg / R
    return 0, (1 if (i - 36) % 6 in (1, 2) else 0), 0.0, 0.0


def staub(f, i, ox):
    if not 13 <= i < 26:
        return
    t = i - 13
    for k in range(4):
        a = t - 3 * k
        if not 0 <= a < 6:
            continue
        x = ox + 3 - 2 * a - k % 2
        y = PT + 28 - (a // 2) - (k % 2)
        gr = [2, 3, 3, 3, 2, 1][a]
        for dy in range(gr):
            for dx in range(gr):
                X, Y = x + dx, y - dy
                if 2 <= X < W - 2 and 2 <= Y < H - 2 and not f[Y, X, 3] and (gr < 3 or (dx + dy) % 2 == 0 or (dx, dy) == (1, 1)):
                    f[Y, X] = (*(ERDE if (dx + dy) % 2 else ERDE_D), 255)


def flamme(f, i, ox, oy):
    """Schwanzflamme: flackert; beim Aufheulen faucht sie lang nach hinten (links)."""
    lang = 3 + (i - 12) // 2 if 12 <= i < 24 else (2 if i % 3 == 0 else 1)
    bx, by = ox + 1, oy + 24
    for k in range(lang):
        x = bx - k
        dy = ((i + k) % 3) - 1 if k > 0 else 0
        c = GLUT if k < lang - 1 else ROT
        for X, Y in ((x, by + dy),) + (((x, by + dy - 1),) if k < lang // 2 else ()):
            if 2 <= X < W - 2 and 2 <= Y < H - 2 and not f[Y, X, 3]:
                f[Y, X] = (*c, 255)


def dampf(f, i, ox, oy):
    for s in (37, 43):
        t = i - s
        if not 0 <= t < 5:
            continue
        x, y = ox + 41 + t, oy + 13 - t // 2
        gr = [2, 3, 3, 3, 2][t]
        for dy in range(gr):
            for dx in range(gr):
                X, Y = x + dx, y - dy
                if 2 <= X < W - 2 and 2 <= Y < H - 2 and not f[Y, X, 3] and (gr == 1 or (dx + dy + t) % 2 == 0):
                    f[Y, X] = (*(HELL if t < 3 else SPEICHE), 255)


def frame(i):
    weg, feder, w_hinten, w_vorn = ablauf(i)
    ox, oy = PL + weg, PT
    f = L.leer(H, W)
    for (cx, cy), w in zip(RAEDER, (w_hinten, w_vorn)):
        rad(f, ox + cx, oy + cy, w)
    k = KOERPER.copy()
    if 36 <= i < 46:                                          # Auge glüht beim Schnauben
        for x, y in AUGE:
            k[y, x] = (*(GLUT if y == 8 else ROT), 255)
    L.einsetzen(f, k, ox, oy + feder)
    flamme(f, i, ox, oy + feder)
    staub(f, i, ox)
    dampf(f, i, ox, oy + feder)
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, face_x=PL + 20.0, extra={'kern': {'x': PL, 'y': PT, 'w': sw, 'h': sh}})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=6)
