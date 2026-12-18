# -*- coding: utf-8 -*-
"""48 Cinder Brood – geplanter Gegner „Rubin“ (Deck-ID planned:rubin, Dragoneer-/Opfer-Deck),
Held/Hauptmotiv: Rubin, the Dragoneer Champion (Base-Karte).

Idee (≠ Shop „Dragon Flight“ (Drachen am Himmel über einer Insel), „Dragon Pilot“ (Zwerg im Höhlenmund),
„Dragon's Hoard“ (Ei im Gold); ≠ 09 „Caldera Dance“ (Krater-Nacht, Flammensäulen)): Rubin steht groß und frontal am Ufer
seiner Lavahöhle – genau die RPG-Höhlenkarte, vor der er auf seiner Karte steht –, den Umhang gespreizt, die Flamme in
der erhobenen Hand. Hinter ihm im glühenden Lavasee, auf drei Felsinseln, seine Drago-Brut: in der Mitte der
Black-Thorn Dragon (wird durch Opfern von Drago-Kreaturen beschworen – Rubins Heldeneffekt), links der Red, rechts der
Green Dragoneer. Spiegelgleicher Aufbau wie ein Wappen: der Champion und seine Drachen.

Quellen:
  Motive.xcf: Rubin = Ebenen 36 „Rubin #2“ (Flamme), 37 „Rubin #1“ (Kopf, Arme, Beine), 38 „Rubin #4“ (Umhang, Brust-
    platte), 39 „Rubin“ (Umhangteil) – zusammengesetzt 56×44, gegen „Sichtbar #120“ (Ebene 35, Kartenfenster bei
    320,18) pixelgleich (0 Abweichungen; = scripts/hero-animations/src/rubin-the-dragoneer-champion.png).
    Höhle: Ebene 1572 „Lava“ (RPG-Karte hinter Rubin auf seiner Karte): daraus die drei 16×16-Kacheln Lava (x268/y72),
    glühender Fels (x108/y88) und dunkle Höhlenwand (x220/y8); der Lageplan (Wand, Ufer, drei Inseln, Ufer vorn) ist mit
    diesen Kacheln neu gelegt, spiegelgleich.
  MotiveGN.xcf: Black-Thorn Dragon = Ebenen 3+4+5 (46×32; = creature-animations/src/black-thorn-dragon.png; in Sichtbar #155
    liegt nur die weiche Schattenebene 2 darüber, die hier durch einen eigenen Schatten ersetzt ist).
  MotiveMoe.xcf: Red Dragoneer = Ebene 6 (32×27), Green Dragoneer = Ebene 3 (28×30), je gegen Sichtbar #178 pixelgleich.
Selbst gezeichnet: Abbruchkanten der Inseln (dunkle Wandkachel), heller Lavasaum an den Kanten, Tiefenabdunklung des
Felses zur Decke hin, Schatten, sieben Funken an der Höhlendecke.

Skalierung (Tiefenebenen):
  Höhle, Lava, Inseln, Black-Thorn Dragon, Red/Green Dragoneer, Funken – 2×-Raster (125×175)
  Rubin + Schatten – 4×-Raster (63×88, um 1 px versetzt), 56×44 → 672×528 px.
  Gesichtsmitte: Augen Sprite-Spalten 25–30, Hörner 22/33 → Mitte 28,0 → 1 + 4·(3 + 28) = 125.
  Gemessen am PNG: Augen (Weiß f6ffff + Pupillen) x 339–410 → Gesichtsmitte x = 375,0; Hornspitzen x 303–446 → 375,0.
"""
import math, random
import numpy as np
from kitI import *  # noqa

rnd = random.Random(48)
B = 'Motive'

# ------------------------------------------------------------------ Quellen
rubin = keep('o48_rubin', compose(B, [36, 37, 38, 39]))                # 56×44, = Sichtbar #120 (Ebene 35) pixelgleich
thorn = keep('o48_black_thorn', compose('MotiveGN', [3, 4, 5]))         # 46×32
red = keep('o48_red_dragoneer', compose('MotiveMoe', [6]))              # 32×27
green = keep('o48_green_dragoneer', compose('MotiveMoe', [3]))          # 28×30
cave = layer(B, 1572)[0:138, 100:420].copy()                            # Lavahöhle seiner Karte (RPG-Karte, 16-px-Kacheln)
T_LAVA = cave[72:88, 168:184, :3]                                       # Lavakachel (16×16, periodisch)
T_ROCK = cave[88:104, 8:24, :3]                                         # glühender Fels (Inseln/Ufer)
T_WALL = cave[8:24, 120:136, :3]                                        # dunkle Höhlenwand

W, H = 125, 175


def tex(t, x, y):
    return t[y % 16, x % 16]


# Lageplan: 0 Wand, 1 Fels, 2 Lava (je Pixel, mit runden Formen)
def blob(x, y, cx, cy, rx, ry, p=2.6):
    # unregelmäßiger Rand (Felsbuckel), aber spiegelgleich, weil x hier schon |x − 62| bzw. symmetrisch ist
    ang = math.atan2((y - cy) / ry, (x - cx) / rx)
    wob = 1.0 + 0.07 * math.sin(3 * ang + 0.5) + 0.05 * math.sin(7 * ang + 1.3)
    return (abs((x - cx) / rx) ** p + abs((y - cy) / ry) ** p) <= wob


def kind(x, y):
    xs = abs(x - 62)                                                     # spiegelgleich
    wall_edge = 20 + 2.0 * math.sin(xs / 7.0) + 1.5 * math.cos(xs / 3.1)
    if y < wall_edge: return 0
    shore = 30 + 2.5 * math.sin(xs / 6.0 + 0.7)
    if y < shore: return 1
    if blob(x, y, 62, 71, 22, 11): return 1                             # Mittelinsel (Black-Thorn Dragon)
    if blob(xs, y, 38, 92, 18, 19, 2.2): return 1                       # Seiteninseln (Dragoneers)
    if y >= 150 + 2.0 * math.sin(xs / 8.0): return 1                    # Ufer vorn (Rubin)
    return 2


K = np.array([[kind(x, y) for x in range(W)] for y in range(H)])

P = Plane(W, H, 2)
P.a[..., 3] = 255
for y in range(H):
    for x in range(W):
        k = K[y, x]
        if k == 0: c = tex(T_WALL, x, y)
        elif k == 1:
            c = tex(T_ROCK, x, y)
            # zur Wand hin dunkler werden (Übergang wie in der Karte)
            if y < 34:
                t = (34 - y) / 14.0
                if dith(t, x, y, 4) > 0.5: c = tex(T_WALL, x, y)
        else: c = tex(T_LAVA, x, y)
        P.a[y, x, :3] = c
# Felskanten zur Lava hin: die zwei untersten Felszeilen als dunkle Abbruchkante (Inseln/Ufer sind erhaben),
# die Lava direkt an der Kante glüht heller
for y in range(H):
    for x in range(W):
        if K[y, x] == 1 and y + 1 < H and (K[y + 1, x] == 2 or (y + 2 < H and K[y + 2, x] == 2)):
            P.a[y, x, :3] = (tex(T_WALL, x, y).astype(float) * 1.6 + np.array((18, 0, 0))).clip(0, 255)
        if K[y, x] == 2 and ((y > 0 and K[y - 1, x] == 1) or (x > 0 and K[y, x - 1] == 1) or (x + 1 < W and K[y, x + 1] == 1)):
            P.a[y, x, :3] = (240, 194, 44)

# Tiefe: oben dunkler (Höhlendecke), Lava insgesamt etwas gedämpft, damit Rubin davor steht
for y in range(H):
    for x in range(W):
        if K[y, x] == 2: f = 0.94                                        # Lava bleibt glühend (gedämpft würde sie oliv)
        else: f = 0.55 + 0.45 * min(1.0, max(0.0, (y - 10) / 90.0))
        P.a[y, x, :3] = np.clip(P.a[y, x, :3] * f, 0, 255)


def shadow(pl, cx, cy, rx, ry, col=(20, 0, 0), a=150):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                pl.px(x, y, col, a)


# Drago-Brut (2×): Black-Thorn Dragon auf der Mittelinsel, Red/Green Dragoneer auf den Seiteninseln
TY = 68
shadow(P, 62.5, TY, 12, 2.2)
P.paste(thorn, 62 - 19, TY - thorn.shape[0] + 1)                         # Körperachse x 19
DY = 79
shadow(P, 25.5, DY, 10, 2)
P.paste(red, 10, DY - red.shape[0] + 1)
shadow(P, 99.5, DY, 9, 2)
P.paste(green, 86, DY - green.shape[0] + 1)

# aufsteigende Funken über der Lava (wenige, nur im 2×-Raster): heller Kopf, dunklerer Schweif darunter
SPARKS = [(14, 12), (31, 9), (47, 5), (79, 13), (95, 7), (110, 16), (62, 3)]
for (x, y) in SPARKS:
    P.px(x, y, (255, 236, 140)); P.px(x, y + 1, (240, 108, 15), 200)

# ================================================================== Ebene 4×: Rubin
# Gesichtsmitte Sprite-Spalte 28,0 (Augen 25–30, Hörner 22/33) → 1 + 4·(3 + 28) = 125 → x 375
F4 = Plane(63, 88, 4, ox=1)
FEET = 80
shadow(F4, 31.5, FEET + 0.5, 29, 1.6, (16, 0, 0), 190)                 # Schatten unter dem Umhangsaum
F4.paste(rubin, 3, FEET - rubin.shape[0] + 1)
cv = compose_planes([P, F4])
save(cv, '48_cinder_brood.png')
