#!/usr/bin/env python3
# Deepsea-Schleim (Spielgestalter 2.1.2027): was in der Zone zurückbleibt, wenn eine Deepsea-Creature zerfließt, bis die nächste Gestalt daraus aufsteht (app-fx-156, Film-Folge „Shark“).
# Streng im Stil der Deepsea-Figuren, Vorbild Deepsea Primordium: hartes 1-px-Schachbrett aus zwei Blautönen, Schattenseite eine Stufe dunkler, 1-px-Kontur, weiße 2×2-Augen ohne Pupille,
# Zahnreihen aus Weiß und dunklem Rot, dünne Fäden wie bei Werewolf und Monstrosity. Farben exakt aus den Sheets der Figuren (nicht aus der Oberflächen-Palette).
#   python3 scripts/creature-animations/_deepsea_ooze.py            → public/anim/deepsea-ooze.png
# Aufbau des Blatts (Maße auch in public/app-fx-156.jsx): Bilder 38 × 30 nebeneinander, Standlinie y = 28. Zeile 0: Aufquellen 0…7 (rückwärts = Versickern). Zeile 1: Leerlauf, 24 Bilder zu 70 ms.
# Die letzte Zeile (y = 60) trägt die Farben als einzelne Pixel: hell, mittel, Schatten, Kontur, Weiß, Maul, Faden.
import math, os
from PIL import Image
A, B, C, D, W, M, F = (0x4d, 0x89, 0x9a), (0x33, 0x5d, 0x77), (0x1e, 0x30, 0x51), (0x0d, 0x10, 0x31), (255, 255, 255), (0x3b, 0, 0), (0x46, 0x0a, 0x0a)
BB, BH, FUSS, AUF, LEER = 38, 30, 28, 8, 24
# Buckel von hinten nach vorn: Mitte, halbe Breite, Höhe, Standlinie, Phase
BUCKEL = [(11, 7.5, 11, -3, .2), (28, 7.5, 10, -3, 2.1), (20, 8, 15, -2, 1.1), (6.5, 5.8, 6, -1, 3.0), (32, 5.6, 6, -1, .8), (14, 8, 8, 0, 4.0), (25, 8, 8.5, 0, 5.2)]
AUGEN = [(2, -3, 5, 0), (0, -2, 4, 9), (1, 1, 4, 15), (5, -3, 3, 19), (6, 2, 4, 5)]            # Buckel, dx, Tiefe unter der Kuppe, Blinzel-Bild
MAUL = [(5, 1, 4, 5, 0), (2, 3, 6, 2, 1)]                                                     # Buckel, dx, Tiefe, Länge, senkrecht
FAEDEN = [(8, 9, D, 0.0, -1), (15, 11, F, 1.7, -1), (24, 12, D, 3.1, 1), (32, 9, F, 4.4, 1)]   # x, Höhe, Farbe, Phase, Neigung

def bild(e, t):
    """e = wie weit aufgequollen (0…1), t = Stelle der Schleife (0…1)"""
    im = Image.new('RGBA', (BB, BH)); px = im.load(); w2 = math.tau
    def P(x, y, f):
        if 0 <= x < BB and 0 <= y < BH: px[int(x), int(y)] = (*f, 255)
    breit = .45 + .55 * min(1, e * 1.35); mitte = BB / 2
    if e > .55:
        for (x0, h, f, ph, n) in FAEDEN:
            L = h * (e - .55) / .45; x1 = mitte + (x0 - mitte) * breit; xv = None
            for k in range(int(L) + 1):
                u = k / h; x = round(x1 + n * u * 3 + math.sin(t * w2 + ph + u * 4.2) * 2.2 * u); y = FUSS - 9 - k
                for q in range(min(x, xv if xv is not None else x), max(x, xv if xv is not None else x) + 1): P(q, y, f)
                xv = x
    kuppe = []
    for i, (cx, hw, h, by, ph) in enumerate(BUCKEL):
        cx = mitte + (cx - mitte) * breit + math.sin(t * w2 + ph) * .6; hw = hw * (.6 + .4 * breit); H = max(1.2, h * e * (1 + .13 * math.sin(t * w2 + ph * 2))); base = FUSS + by
        top = lambda x: base - H * max(0, 1 - abs((x + .5 - cx) / hw) ** 2.3) ** .8
        drin = lambda x, y: abs(x + .5 - cx) < hw and round(top(x)) <= y <= base
        kuppe.append((cx, hw, round(top(round(cx - .5))), base))
        for x in range(int(cx - hw) - 1, int(cx + hw) + 2):
            for y in range(max(0, round(top(x))), base + 1):
                if not drin(x, y): continue
                rand = not drin(x, y - 1) or not drin(x - 1, y) and y < base or not drin(x + 1, y)
                u = (x + .5 - cx) / hw; v = (y - top(x)) / max(1, H); sch = (x + y) & 1
                if y == base: P(x, y, D)
                elif rand: P(x, y, D if u > .35 else C)
                elif u + v * .7 > .85: P(x, y, B if sch else C)
                else: P(x, y, A if sch else B)
    if e > .6:
        n = round(t * LEER) % LEER
        for (i, dx, tief, zu) in AUGEN:
            cx, hw, oben, base = kuppe[i]; x, y = round(cx + dx), min(base - 3, oben + tief)
            if (n - zu) % LEER < 2: P(x, y + 1, D); P(x + 1, y + 1, D)
            else:
                for a in (0, 1):
                    for b in (0, 1): P(x + a, y + b, W)
        for (i, dx, tief, L, hoch) in MAUL:
            cx, hw, oben, base = kuppe[i]; x, y = round(cx + dx), min(base - 3, oben + tief)
            for a in range(6 if hoch else L):
                for b in range(2):
                    X, Y = (x + b, y + a) if hoch else (x + a, y + b)
                    if Y < base: P(X, Y, W if (a + b) & 1 else M)
    return im

blatt = Image.new('RGBA', (BB * LEER, BH * 2 + 1))
for k in range(AUF): blatt.paste(bild((k + .6) / AUF, k / LEER), (k * BB, 0))
for k in range(LEER): blatt.paste(bild(1, k / LEER), (k * BB, BH))
for i, f in enumerate((A, B, C, D, W, M, F)): blatt.putpixel((i, BH * 2), (*f, 255))
ziel = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'anim', 'deepsea-ooze.png')
blatt.save(ziel, optimize=True); print(os.path.normpath(ziel), blatt.size, os.path.getsize(ziel))
