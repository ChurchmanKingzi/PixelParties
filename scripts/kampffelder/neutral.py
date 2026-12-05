# -*- coding: utf-8 -*-
"""Neutrale Kampffelder (Rotation `PP_BF_FELDER`): Steinarena, Gladiatoren-Sand, Tempelboden, Burghof bei Nacht, Kristallhöhle, Bibliotheks-Mosaik.

Aufruf:  python3 scripts/kampffelder/neutral.py [feld …]
Schreibt je Feld nach public/bf/<id>/: bg.png, edge_l.png, edge_r.png (`meta.edgeR`), meta.json und bei tempel/kristall die Puls-Masken (runes-/veins-lit/-half.png).
Werkzeug (Bild, Farbreihen, Körper, Palettenprüfung) und Sichtgeometrie: scripts/kampffelder/kampagne.py (Kopfkommentar). Fremde Farbe → Abbruch.

Aufbau der Randstücke (für die geneigte Plane des Desktops entworfen): u = 0…≈7 ist eine durchlaufende Mauer/Wand — ihre äußerste Spalte setzt der Renderer in den
Keil bis zum Bildrand fort. Einzelne Körper stehen in der fernen Hälfte (v < 50) bei u ≈ 7…20; zur nahen Reihe hin läuft der Streifen aus dem Bild (sichtbar nur
u ≳ 27·v/96 − 13,5), darum rücken Körper dort nach innen und werden kleiner. Helle Felder (sand) haben keine Randabdunklung (`dim.rand` unter 1/32: kein Rasterpunkt).
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kampagne as K                                       # noqa: E402
from kampagne import (TW, TH, EW, F, Bild, Rand, Maske, hsh, vn, klemme, in_ell, kreis_px, schatten_ell, schatten_rect, kiste, rund, wulst, linie, stab,   # noqa: E402
                      voronoi, fleck, aussen, lum, staub, funkeln, STAHL, STEIN, GOLD, MESSING, ROT, EICHE, NUSS, TEAK, CREME, LAVA, LILA, TUERKIS, LAPIS,
                      OCKER, ZIEGEL, BEIN, GRUEN, BLAU, FELS, tessera)

KEIN_DIM = 0.03                                            # < 1/32: die Randabdunklung setzt keinen einzigen Punkt


def meta(dim, anim):
    return {'dim': {'rand': dim}, 'ew': EW, 'tile': TW, 'anim': anim}


def spr(e, x0, y0, zeilen, farben):
    """Sprite im Randstück; beim rechten Randstück (LX < 0, wird gespiegelt gezeigt) zeilenweise gedreht, damit seine Lichtseite links im Bild bleibt."""
    if K.LX < 0:
        zeilen = [z[::-1] for z in zeilen]
    e.sprite(x0, y0, zeilen, farben)


def mauer(e, u1, reihe, seed, kurs=25, v0=0.42, versatz=0, moos=None, moos_ab=0.76):
    """Mauerkrone von oben, u = 0…u1: Quader der Länge `kurs`, Fugen quer; Spalte 0 ohne Körnung (wird nach außen fortgesetzt). Innen fällt sie zum Boden ab."""
    for v in range(TH):
        s, q = (v + versatz) % kurs, ((v + versatz) // kurs) % (TH // kurs)
        for u in range(u1):
            if s == 0:
                val = 0.06
            else:
                val = v0 + (hsh(q, 0, seed) - 0.5) * 0.18 + (0.15 if s == 1 else 0) - (0.12 if s == kurs - 1 else 0)
                if u:
                    val += (vn(u, v, 5, 6, seed + 1, 30, TH) - 0.5) * 0.14
            e.t(u, v, reihe, val, 0)
            if moos and u and s and vn(u, v, 6, 9, seed + 2, 30, TH) > moos_ab:
                e.set(u, v, moos[0] if hsh(u, v, seed + 3) > 0.4 else moos[1])
        if K.LX > 0:                                       # Licht von außen: Schatten der Mauer auf dem Boden
            e.ab(u1, v, 0.5)
            e.ab(u1 + 1, v, 0.3)
        elif s:                                            # Licht von innen: die Innenkante der Krone leuchtet
            e.ab(u1 - 1, v, -0.25, 0)


def schale(e, cu, cv, r, reihe=STAHL, glut=True):
    """Feuerschale von oben: Eisenrand, Glut (die Flamme setzt `flameE` darauf)."""
    rund(e, cu, cv, r, reihe, hoch=3 if r > 4 else 2, v=0.38)
    if glut:
        rund(e, cu, cv, r - 1.6, LAVA, hoch=0, v=0.5, k=-0.2)
        for k in range(5):
            w = k * 2.4 + 0.7
            e.set(cu + math.cos(w) * (r - 2.8), cv + math.sin(w) * (r - 2.8), '#3a0000')


def fass(e, cu, cv, r, holz=EICHE, reif=STAHL):
    rund(e, cu, cv, r, holz, hoch=3, v=0.45, k=0.3)
    wulst(e, cu, cv, r, r - 1.2, reif, hoch=0, v=0.5, k=0.3)
    for du in range(-int(r) + 2, int(r) - 1, 2):           # Deckelbretter laufen in v
        for dv in range(-int(r), int(r) + 1):
            if math.hypot(du, dv) < r - 1.6:
                e.ab(cu + du, cv + dv, 0.18, 0)


def kisteX(e, x0, y0, w, h, reihe, hoch=3):
    """Lattenkiste mit Kreuzverstrebung."""
    def deckel(b, x0, y0, w, h):
        for i in range(2, min(w, h) - 2):
            b.ab(x0 + i * (w - 1) // (min(w, h) - 1), y0 + i, 0.22, 0)
            b.ab(x0 + w - 1 - i * (w - 1) // (min(w, h) - 1), y0 + i, 0.22, 0)
        for x in range(x0 + 2, x0 + w - 2):
            b.ab(x, y0 + 1, -0.12, 0)
    kiste(e, x0, y0, w, h, reihe, hoch=hoch, v=0.5, deckel=deckel)


def reihen_platten(b, reihe, seed, fuge, hoehe=25, breiten=(32, 24, 40, 24, 32, 40), v0=0.5, streu=0.1, korn=0.1, fase=0.14):
    """Rechteckplatten im Läuferverband (Zeilen der Höhe `hoehe`, Breiten periodisch über 192): Fuge oben/links, Lichtfase daneben, Schattenfase unten/rechts."""
    for y in range(TH):
        r, ly = y // hoehe, y % hoehe
        x0, i = (r * 52) % TW, r * 2
        grenzen = []
        x = x0
        while x < x0 + TW:
            w = breiten[i % len(breiten)]
            grenzen.append((x, w, i))
            x += w
            i += 1
        for xx in range(TW):
            for (gx, w, gi) in grenzen:
                lx = (xx - gx) % TW
                if lx < w:
                    break
            if lx == 0 or ly == 0:
                b.set(xx, y, fuge)
                continue
            v = v0 + (hsh(gi, r, seed) - 0.5) * 2 * streu + (vn(xx, y, 9, 7, seed + 1) - 0.5) * korn + (vn(xx, y, 48, 34, seed + 2) - 0.5) * 0.1
            if lx == 1 or ly == 1:
                v += fase
            if lx == w - 1 or ly == hoehe - 1:
                v -= fase
            b.t(xx, y, reihe, v)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 1) STEIN — Steinarena: große Quaderplatten, eingelegter Ring aus Keilsteinen, Bronzestern in der Mitte, Abnutzung; Rand: Arenamauer, Feuerschalen,
#    Rundschild, Schwerter, Fass
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
ARENA = F('#222222', '#323232', '#535353', '#686868', '#7f7f7f', '#929292')     # zwischen #323232 und #535353 gibt es kein Grau: die Fläche bleibt darüber (kein grobes Raster)


def stein():
    b = Bild(TW, TH, weich=0.1)
    reihen_platten(b, ARENA, 201, '#222222', v0=0.5, streu=0.09, korn=0.05, fase=0.15)
    for (cx, cy, rx, ry, s) in ((46, 30, 12, 7, 1), (146, 68, 13, 8, 2), (96, 86, 16, 6, 3), (20, 80, 9, 6, 4), (170, 20, 10, 6, 5)):     # ausgetretene Stellen
        fleck(b, cx, cy, rx, ry, -0.1, 202 + s)
    for k in range(26):                                    # Ausbrüche an Plattenecken
        x, y = int(hsh(k, 1, 203) * TW), int(hsh(k, 2, 203) * TH)
        if math.hypot(x - 96, y - 50) > 33:
            b.ab(x, y, 0.4, 0); b.ab(x + 1, y, 0.25, 0); b.ab(x, y + 1, -0.15, 0)
    for i in range(34):                                    # Riss (läuft in die Tiefe)
        b.ab(150 + 3 * math.sin(i * 0.4) + i * 0.15, 8 + i, 0.45, 0)
    for x, y, d in kreis_px(96, 50, 31):
        dx, dy = x + 0.5 - 96, y + 0.5 - 50
        w = math.atan2(dy, dx)
        n = -(dx + dy) / max(1, d) / 1.414
        if 26 <= d < 30.5:                                 # Keilstein-Ring
            f = (w + math.pi) * 24 / (2 * math.pi)
            if d < 26.8 or d >= 29.7 or abs(f % 1 - 0.5) > 0.45:
                b.set(x, y, '#222222')
            else:
                b.t(x, y, ARENA, 0.7 + (hsh(int(f), 4, 204) - 0.5) * 0.16 + (0.1 if d < 27.8 else -0.08 if d > 28.8 else 0) * (1 if n > 0 else -1), 0.2)
        elif 17.5 <= d < 18.6:                             # geschnittene Rille
            b.t(x, y, ARENA, 0.12 if n > 0 else 0.75, 0)
        elif d < 8.5:                                      # Mittelstein mit Bronzestern
            arm = min(abs(dx), abs(dy))
            lang = max(abs(dx), abs(dy))
            if d >= 7.4:
                b.set(x, y, '#222222')
            elif arm < (6.5 - lang) * 0.34 + 0.5:
                b.t(x, y, MESSING, 0.42 + n * 0.3 + (0.2 if d < 1.6 else 0), 0)
            else:
                b.t(x, y, ARENA, 0.66 + n * 0.12, 0.2)

    e = Rand('#08060c')
    WAND = F('#141414', '#222222', '#323232', '#535353')
    mauer(e, 7, WAND, 205, v0=0.6)
    for v in range(TH):                                    # Sockelstreifen vor der Mauer
        e.t(9 if K.LX > 0 else 7, v, ARENA, 0.3, 0)
    kiste(e, 9, 6, 13, 13, ARENA, hoch=3, v=0.55)          # Sockel der großen Feuerschale
    schale(e, 15.5, 12.5, 5.2)
    rund(e, 14.5, 32, 5.4, ROT, hoch=2, v=0.5, k=0.3)      # Rundschild
    wulst(e, 14.5, 32, 5.4, 4.2, MESSING, hoch=0, v=0.5)
    rund(e, 14.5, 32, 1.7, MESSING, hoch=0, v=0.6)
    stab(e, 10, 41, 20, 51, STAHL, dick=1, hoch=1, v=0.7)  # gekreuzte Schwerter
    stab(e, 20, 41, 10, 51, STAHL, dick=1, hoch=1, v=0.7)
    for (u, v) in ((10, 41), (20, 41)):
        e.set(u, v, MESSING[3]); e.set(u + (1 if u < 15 else -1), v - 1, MESSING[2]); e.set(u - (1 if u < 15 else -1), v + 1, MESSING[2])
    fass(e, 15, 61, 4.6)
    schale(e, 18.5, 77, 3.6)
    for (u, v, r) in ((21, 90, 2.2), (24, 93, 1.4), (19, 94, 1.3)):
        rund(e, u, v, r, ARENA, hoch=1, v=0.55)
    m = meta(KEIN_DIM, [{'t': 'flameE', 'x': 15.5, 'y': 11.5}, {'t': 'flameE', 'x': 18.5, 'y': 76, 'small': True}, {'t': 'sparksE', 'n': 4, 'x': 15.5, 'y': 9, 'rise': 20},
                   staub(10, ['#686868', '#7f7f7f'], 0.8, 1), funkeln([(96, 50), (96, 21), (67, 50), (125, 50)], ['#fbe181', '#e3ce36'])])
    return b, e, m, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 2) SAND — Gladiatoren-Sand: Windrippen in Laufrichtung, geharkte Ringe um die Mitte, Fußspuren, Bronzemarke; Rand: Bohlenzaun, Schild, Speere,
#    Amphore, Helm, Eimer
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
ASAND = F('#6b4a2a', '#886c44', '#a89370', '#b29466', '#ccb799', '#e0c085')


def sandkorn(x, y):
    v = 0.43 + (vn(x, y, 48, 25, 211) - 0.5) * 0.2 + (vn(x, y, 6, 5, 212) - 0.5) * 0.1
    v += math.sin(2 * math.pi * (x + 3.5 * math.sin(2 * math.pi * y / 50) + 2 * math.sin(2 * math.pi * y / 20)) / 12) * 0.05      # Windrippen laufen in y
    return v


def sand():
    b = Bild(TW, TH, weich=0.45)
    for y in range(TH):
        for x in range(TW):
            v = sandkorn(x, y)
            d = math.hypot(x + 0.5 - 96, y + 0.5 - 50)
            if 11 <= d < 31 and vn(x, y, 20, 14, 213) < 0.8:          # geharkte Ringe, stellenweise zertreten
                ph = (d - 11) % 5
                v += -0.24 if ph < 1.3 else 0.13 if ph < 2.6 else 0
            elif d < 11:
                v -= 0.05 + (0.1 if d > 9.6 else 0)
            b.t(x, y, ASAND, v)
    rund(b, 96, 50, 3.4, MESSING, hoch=1, v=0.45, k=0.3)   # Bronzemarke der Arenamitte
    b.set(95, 49, MESSING[5])
    for k in range(18):                                    # Fußspuren (Paare, laufen quer und längs)
        x, y = 8 + hsh(k, 1, 214) * 176, 4 + hsh(k, 2, 214) * 90
        if abs(math.hypot(x - 96, y - 50) - 20) < 13:
            continue
        for j in range(3):
            fx, fy = x + j * 5, y + (j % 2) * 3 + j
            for (dx, dy) in ((0, 0), (1, 0), (0, 1), (1, 1), (0, 2)):
                b.ab(fx + dx, fy + dy, 0.22)
            b.ab(fx + 2, fy + 1, -0.12)
    for k in range(22):                                    # Kiesel
        x, y = int(hsh(k, 3, 215) * TW), int(hsh(k, 4, 215) * TH)
        b.t(x, y, ASAND, 0.95, 0); b.ab(x + 1, y + 1, 0.3, 0)
    for (cx, cy, rx, ry, s) in ((40, 70, 10, 5, 1), (150, 26, 11, 5, 2), (120, 88, 9, 4, 3)):     # dunkle, feuchte Stellen
        fleck(b, cx, cy, rx, ry, 0.12, 216 + s)

    e = Rand('#3a2412')
    for v in range(TH):
        for u in range(8, EW):                             # Sand reicht bis an den Zaun (verdeckt nichts: gleicher Ton wie die Kachel, zum Rand dunkler)
            if u < 13:
                e.t(u, v, ASAND, sandkorn(u * 3 + 500, v) - (13 - u) * 0.035, 0.45)
        e.t(0, v, NUSS, 0.3, 0)
        e.t(1, v, NUSS, 0.2, 0)
        for u in range(2, 7):                              # Bohle des Zauns
            s = v % 25
            e.t(u, v, EICHE, 0.06 if s == 12 else 0.5 + (vn(u * 7, v, 3, 20, 217, 210, TH) - 0.5) * 0.3 + (0.14 if u == (2 if K.LX > 0 else 6) else -0.14 if u == (6 if K.LX > 0 else 2) else 0), 0.2)
        if K.LX > 0:
            e.ab(7, v, 0.5); e.ab(8, v, 0.28)
        else:
            e.t(7, v, ASAND, 0.4, 0)
    for k in range(4):                                     # Pfosten
        kiste(e, 1, k * 25 - 3, 7, 6, NUSS, hoch=2, v=0.7)
    rund(e, 15, 13, 5.6, ROT, hoch=2, v=0.52, k=0.3)       # Rundschild
    wulst(e, 15, 13, 5.6, 4.4, MESSING, hoch=0, v=0.5)
    rund(e, 15, 13, 1.8, MESSING, hoch=0, v=0.62)
    for (u, v0) in ((11, 23), (14, 25), (17, 23)):         # Speere
        stab(e, u, v0 + 3, u, v0 + 24, NUSS, dick=2, hoch=1, v=0.6)
        spr(e, u - 1, v0 - 3, ['.aa.', '.ab.', 'aabb', 'aabb', '.ab.', '.ab.'], {'a': STAHL[7], 'b': STAHL[4]})
    rund(e, 16, 58, 4.4, ZIEGEL, hoch=3, v=0.6, ry=5.2)    # Amphore mit Wasser
    rund(e, 16, 58, 2.2, F('#14285a', '#223962', '#405f8c'), hoch=0, v=0.5, k=-0.3)
    rund(e, 19, 73, 3.4, STAHL, hoch=2, v=0.6)             # Helm mit Kamm
    for dv in range(-3, 4):
        e.t(19, 73 + dv, ROT, 0.7 - abs(dv) * 0.06, 0)
    rund(e, 23, 88, 3, EICHE, hoch=2, v=0.5)               # Eimer
    rund(e, 23, 88, 1.8, F('#14285a', '#223962', '#405f8c'), hoch=0, v=0.5, k=-0.3)
    aussen(e, NUSS[2])
    m = meta(KEIN_DIM, [staub(24, ['#ccb799', '#a89370', '#e0c085'], 0.9, 1), funkeln([(96, 50)], ['#fbe181', '#e3ce36'])])
    return b, e, m, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 3) TEMPEL — Tempelboden: dunkle Quadratplatten, eingelassene Runenbahnen und Runenkreis (pulsieren: runes-lit/-half); Rand: Tempelwand, Säulenbasen,
#    Opferschale, Runentafel, Urne
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
NACHT = F('#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51', '#59606e')
RUNE = F('#223962', '#405f8c', '#66a1a1', '#74b8b8', '#91e6e6', '#b2eeee', '#e5f5fa')
GLYPHEN = (['..#..', '.#.#.', '#...#', '.#.#.', '..#..'], ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], ['..#..', '..#..', '#####', '..#..', '..#..'],
           ['.###.', '#...#', '#.#.#', '#...#', '.###.'], ['#.#.#', '.###.', '..#..', '.###.', '#.#.#'], ['..#..', '.###.', '#.#.#', '..#..', '.#.#.'],
           ['###..', '#....', '#.###', '....#', '..###'], ['#...#', '#...#', '#####', '..#..', '..#..'])


def tempel():
    b = Bild(TW, TH, weich=0.3)
    lit, half = Maske(), Maske()
    reihen_platten(b, NACHT, 221, '#08060c', breiten=(32,), v0=0.52, streu=0.07, korn=0.08, fase=0.12)
    for y in range(TH):                                    # jede zweite Platte ruhiger Schachbrett-Ton
        for x in range(TW):
            if ((x - (y // 25) * 52 % TW) // 32 + y // 25) % 2 == 0 and b.lv[y][x]:
                b.ab(x, y, 0.07)

    def rune(x, y, stufe):
        b.set(x, y, RUNE[stufe]); half.set(x, y, RUNE[stufe + 1]); lit.set(x, y, RUNE[stufe + 2])

    for x, y, d in kreis_px(96, 50, 31):
        dx, dy = x + 0.5 - 96, y + 0.5 - 50
        if 29.3 <= d < 30.5 or 21.2 <= d < 22.3:           # zwei Kreisrillen
            rune(x, y, 1)
        elif 30.5 <= d < 31.4 or 20.3 <= d < 21.2:         # Schattenkante der Rille
            b.set(x, y, '#08060c')
        elif d < 12:                                       # Stern: acht Strahlen
            a, l = min(abs(dx), abs(dy)), max(abs(dx), abs(dy))
            diag = abs(abs(dx) - abs(dy))
            if (a < 0.9 and l < 11) or (diag < 0.9 and d < 7):
                rune(x, y, 3 if d < 4 else 2)
    for k in range(8):                                     # Glyphen zwischen den Rillen
        w = k * math.pi / 4 + math.pi / 8
        gx, gy = int(96 + math.cos(w) * 25.8) - 2, int(50 + math.sin(w) * 25.8) - 2
        for j, z in enumerate(GLYPHEN[k]):
            for i, ch in enumerate(z):
                if ch == '#':
                    rune(gx + i, gy + j, 2)
    for xb in (71, 120):                                   # Runenbahnen in den Gassen (laufen auf den Fluchtpunkt zu)
        for y in range(TH):
            if abs(y - 50) > 33 or abs(y - 50) < 0:
                if y % 10 < 7:
                    rune(xb, y, 1)
                    b.set(xb + 1, y, '#08060c')
    for (gx, gy, k) in ((14, 20, 2), (176, 74, 5), (14, 74, 7), (176, 20, 0)):       # einzelne Zeichen außen
        for j, z in enumerate(GLYPHEN[k]):
            for i, ch in enumerate(z):
                if ch == '#':
                    rune(gx + i, gy + j, 1)

    e = Rand('#08060c')
    WAND = F('#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51')
    SAEULE = F('#1a1a2e', '#282834', '#3e3e51', '#59606e', '#808898', '#9aa3b6')
    mauer(e, 7, WAND, 222, v0=0.62)
    for v in range(TH):                                    # Runenband am Wandfuß
        if v % 10 < 7:
            e.set(9, v, RUNE[1])
    for cv in (15, 64):                                    # Säulenbasen: Plinthe, Trommel mit Kanneluren
        gr = 14 if cv < 50 else 12
        u0 = 9 if cv < 50 else 12
        kiste(e, u0, cv - gr // 2, gr, gr, SAEULE, hoch=3, v=0.4)
        rund(e, u0 + gr / 2, cv, gr / 2 - 1.2, SAEULE, hoch=0, v=0.62, k=0.4)
        for k in range(10):
            w = k * math.pi / 5
            for r in (gr / 2 - 3.6, gr / 2 - 2.6):
                e.ab(u0 + gr / 2 + math.cos(w) * r, cv + math.sin(w) * r, 0.22, 0)
        rund(e, u0 + gr / 2, cv, gr / 2 - 4.6, SAEULE, hoch=0, v=0.3, k=0.15)
    rund(e, 15, 36, 4.6, STAHL, hoch=2, v=0.4)             # Opferschale mit leuchtendem Wasser
    rund(e, 15, 36, 3, RUNE, hoch=0, v=0.55, k=-0.25)
    e.set(14, 35, RUNE[6])
    kiste(e, 11, 44, 9, 7, SAEULE, hoch=2, v=0.45)         # Runentafel
    for (du, dv) in ((2, 2), (3, 3), (4, 2), (5, 4), (6, 2), (2, 4), (6, 4)):
        e.set(11 + du, 44 + dv, RUNE[3])
    rund(e, 21, 83, 3.2, SAEULE, hoch=2, v=0.5)            # Urne
    rund(e, 21, 83, 1.5, WAND, hoch=0, v=0.2, k=0)
    m = meta(0.1, [{'t': 'pulse', 'src': 'runes', 'period': 4200}, staub(14, ['#59606e', '#74b8b8', '#91e6e6'], 0.6, 1),
                   funkeln([(96, 50), (96, 24), (70, 50), (122, 50), (96, 76), (71, 12), (120, 88)], ['#91e6e6', '#ffffff'])])
    return b, e, m, {'runes-lit': lit, 'runes-half': half}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 4) HOF — Burghof bei Nacht: runde Katzenköpfe im Mondlicht, Pfützen in den Gassen, Steinkranz mit Mittelstein; Rand: Burgmauer mit Moos, Feuerkörbe,
#    Kiste, Fass, Säcke, Eimer
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
HOFST = F('#12101f', '#1a1a2e', '#282834', '#3e3e51', '#59606e', '#808898')
HOFWARM = F('#27180c', '#3a2412', '#4a2a10', '#5a341a', '#6e4421')
TEICH = F('#00213f', '#14285a', '#223962', '#2f539d', '#4e82cb')
PFUETZEN = ((70, 20, 8, 4.5, 1), (121, 78, 9, 5, 2), (72, 84, 6, 3, 3), (119, 14, 5, 2.5, 4), (20, 56, 9, 4, 5), (172, 40, 9, 4, 6))


def hof():
    b = Bild(TW, TH, weich=0.25)
    for y in range(TH):
        for x in range(TW):
            ri, ly = y // 5, y % 5
            xo = x + (4 if ri % 2 else 0)
            st, lx = (xo // 8) % 24, xo % 8
            if ly == 4 or lx == 7 or (ly in (0, 3) and lx in (0, 6)):          # Fuge; runde Ecken
                b.set(x, y, '#12101f' if vn(x, y, 16, 12, 231) < 0.84 else '#18300a')
                continue
            h = hsh(st, ri, 232)
            v = 0.44 + (h - 0.5) * 0.16 + (vn(x, y, 40, 30, 233) - 0.5) * 0.14
            if (lx, ly) in ((1, 0), (2, 0), (0, 1), (1, 1)):
                v += 0.14                                  # Mondlicht auf der Kuppe
            if ly == 3 or lx == 6:
                v -= 0.12
            b.t(x, y, HOFST, v)
    for x, y, d in kreis_px(96, 50, 30):                   # Steinkranz und Mittelstein
        dx, dy = x + 0.5 - 96, y + 0.5 - 50
        w = math.atan2(dy, dx)
        n = -(dx + dy) / max(1, d) / 1.414
        if 24.5 <= d < 29.5:
            f = (w + math.pi) * 22 / (2 * math.pi)
            if d < 25.3 or d >= 28.7 or abs(f % 1 - 0.5) > 0.43:
                b.set(x, y, '#08060c')
            else:
                b.t(x, y, HOFST, 0.72 + (hsh(int(f), 5, 234) - 0.5) * 0.2 + 0.12 * n, 0.2)
        elif d < 8:
            if d >= 7 or (abs(dx) < 0.6 or abs(dy) < 0.6):
                b.set(x, y, '#08060c')
            else:
                b.t(x, y, HOFST, 0.7 + 0.14 * n + (0.1 if (dx < 0) == (dy < 0) else 0), 0.2)
    for (cx, cy, rx, ry, s) in PFUETZEN:                   # Pfützen: nasser Saum, dunkles Wasser, Mondspiegel
        for y in range(int(cy - ry - 3), int(cy + ry + 4)):
            for x in range(int(cx - rx - 3), int(cx + rx + 4)):
                d = math.sqrt(in_ell(x, y, cx, cy, rx, ry)) + (vn(x, y, 6, 5, 235 + s) - 0.5) * 0.5
                if d < 0.86:
                    b.t(x, y, TEICH, 0.3 + (0.86 - d) * 0.35 + (vn(x, y, 12, 4, 236) - 0.5) * 0.2, 0.3)
                elif d < 1.0:
                    b.t(x, y, TEICH, 0.05, 0)
                elif d < 1.3:
                    b.ab(x, y, 0.2)
        for (ox, oy, ln) in ((-rx * 0.4, -ry * 0.3, 4), (rx * 0.15, ry * 0.25, 3)):
            for i in range(ln if rx > 6 else ln - 1):
                b.set(cx + ox + i, cy + oy, '#89abdc' if i else '#b4cff8')

    e = Rand('#08060c')
    WAND = F('#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51')
    mauer(e, 8, WAND, 237, v0=0.62, moos=('#18300a', '#0a1a04'), moos_ab=0.84)
    schale(e, 15, 12, 5.2)                                 # Feuerkorb
    for (du, dv) in ((-5, -5), (5, -5), (-5, 5), (5, 5)):  # Füße
        e.t(15 + du, 12 + dv, STAHL, 0.5, 0)
    for v in range(3, 23):                                 # Feuerschein auf dem Pflaster (warmes Raster um den Korb)
        for u in range(8, 26):
            d = math.hypot(u + 0.5 - 15, v + 0.5 - 12)
            if 6.4 < d < 10.5 and e.get(u, v) is None and (u + v) % 2 == 0 and hsh(u, v, 238) < (10.5 - d) / 4:
                e.set(u, v, HOFWARM[2] if d > 8.4 else HOFWARM[3])
    kisteX(e, 10, 26, 11, 11, NUSS)
    fass(e, 16, 46, 4.8, holz=NUSS)
    rund(e, 14, 58, 4.2, F('#3a2412', '#5a3c14', '#886c44', '#a89370'), hoch=2, v=0.5, ry=3.4)       # Säcke
    rund(e, 19, 62, 3.6, F('#3a2412', '#5a3c14', '#886c44', '#a89370'), hoch=2, v=0.45, ry=3)
    e.set(14, 55, '#27180c'); e.set(19, 59, '#27180c')
    schale(e, 19, 76, 3.6)
    rund(e, 23, 90, 2.8, NUSS, hoch=2, v=0.6)              # Eimer
    rund(e, 23, 90, 1.6, TEICH, hoch=0, v=0.5, k=-0.3)
    m = meta(0.1, [{'t': 'flameE', 'x': 15, 'y': 11}, {'t': 'flameE', 'x': 19, 'y': 75, 'small': True}, {'t': 'sparksE', 'n': 3, 'x': 15, 'y': 8, 'rise': 18},
                   funkeln([(67, 19), (73, 21), (118, 77), (123, 79), (72, 84), (17, 55), (169, 39)], ['#ffffff', '#b4cff8']),
                   staub(10, ['#59606e', '#7e7d9b'], 0.7, -1)])
    return b, e, m, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 5) KRISTALL — Kristallhöhle: Felsschollen, violett glühende Adern in den Spalten (pulsieren: veins-lit/-half), geschliffene Kristallplatte mit Ritualkreis;
#    Rand: Höhlenwand, Kristallstufen, Stalagmiten
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
HOEHLE = F('#08060c', '#12101f', '#1a1a2e', '#291f3d', '#3e3e51', '#59606e')
ADER = F('#291f3d', '#401a66', '#58238c', '#7e41ba', '#b38ed7', '#d6bbf1', '#ffffff')


def splitter(e, x0, y0, wkl, lang, breit, reihe=ADER, hoch=2):
    """Kristallspitze von oben: liegt schräg in Richtung `wkl`, zwei Facetten (Licht-/Schattenseite), heller Grat, Schlagschatten."""
    wx, wy = math.cos(wkl), math.sin(wkl)
    pts = []
    for y in range(int(y0 - lang - 2), int(y0 + lang + 3)):
        for x in range(int(x0 - lang - 2), int(x0 + lang + 3)):
            dx, dy = x + 0.5 - x0, y + 0.5 - y0
            t, s = dx * wx + dy * wy, -dx * wy + dy * wx
            if 0 <= t <= lang and abs(s) <= breit * min(1.0, t / 1.5 + 0.4, (lang - t) / (lang * 0.45)):
                pts.append((x, y, t, s))
    for x, y, t, s in pts:
        e.ab(x + hoch * K.LX, y + hoch, 0.3)
    for x, y, t, s in pts:
        hell = (-s * wy * K.LX + s * wx) < 0                 # Normale der Facette zeigt nach oben links (im Bild)
        v = (0.7 if hell else 0.26) + t / lang * 0.12
        if abs(s) < 0.6:
            v = 0.95
        e.t(x, y, reihe, v, 0)


def kristall():
    b = Bild(TW, TH, weich=0.3)
    lit, half = Maske(), Maske()
    vo = voronoi(32, 25, 241)

    def glimm(x, y, v):
        b.t(x, y, ADER, v, 0.25); half.t(x, y, ADER, v + 0.16, 0.25); lit.t(x, y, ADER, v + 0.32, 0.25)

    for y in range(TH):
        for x in range(TW):
            z, d, (kx, ky) = vo(x, y)
            kraft = vn(x, y, 32, 25, 242)
            breit = 0.6 + 0.45 * vn(x, y, 20, 16, 243)
            r = math.hypot(x + 0.5 - 96, y + 0.5 - 50)
            if r < 30:
                kraft -= 0.25                              # im Ritualkreis ruhen die Adern
            if d < breit:
                if kraft > 0.52:
                    glimm(x, y, 0.22 + (kraft - 0.52) * 0.9 + (1 - d / breit) * 0.2)
                else:
                    b.set(x, y, '#08060c')
                continue
            v = 0.52 + (hsh(z[0], z[1], 244) - 0.5) * 0.24 + (vn(x, y, 6, 5, 245) - 0.5) * 0.12
            v += klemme(-((x - kx) + (y - ky)) / 30, -0.12, 0.12)
            if d < breit + 1.1:
                v += 0.14 if (x - kx) + (y - ky) < 0 else -0.16
            b.t(x, y, HOEHLE, v)
    for x, y, r in kreis_px(96, 50, 30):                   # Ritualkreis: glühende Rille; Mitte: sechseckige Kristallplatte
        dx, dy = x + 0.5 - 96, y + 0.5 - 50
        w = math.atan2(dy, dx)
        if 27.2 <= r < 28.6:
            glimm(x, y, 0.42 + (vn(x, y, 10, 10, 246) - 0.5) * 0.2)
        elif 28.6 <= r < 29.5 or 26.3 <= r < 27.2:
            b.set(x, y, '#08060c')
        else:
            hexr = r * math.cos((w % (math.pi / 3)) - math.pi / 6)
            if hexr < 9:
                sek = int((w + math.pi) / (math.pi / 3)) % 6
                if hexr >= 8 or abs((w % (math.pi / 3)) - 0) < 0.07 and hexr > 3.2:
                    b.set(x, y, '#12101f')
                elif hexr < 3.2:
                    glimm(x, y, 0.5)
                else:
                    b.t(x, y, ADER, (0.3, 0.46, 0.62, 0.5, 0.3, 0.12)[sek] + (0.1 if hexr < 4.6 else 0), 0)
    for k in range(6):                                     # sechs Kristallrauten im Kreis
        w = k * math.pi / 3 + math.pi / 6
        cx, cy = 96 + math.cos(w) * 19, 50 + math.sin(w) * 19
        for dy in range(-3, 4):
            for dx in range(-2, 3):
                if abs(dx) * 1.5 + abs(dy) <= 3.2:
                    v = 0.42 + (0.2 if dx + dy < 0 else -0.1)
                    b.t(cx + dx, cy + dy, ADER, v, 0)
                    if dx == 0 and dy == 0:
                        glimm(cx, cy, 0.6)
    for k in range(16):                                    # Kristallsplitter im Boden
        x, y = int(hsh(k, 1, 247) * TW), int(hsh(k, 2, 247) * TH)
        if math.hypot(x - 96, y - 50) > 32 and b.lv[y][x] and b.lv[y][x][0] is HOEHLE:
            b.set(x, y, ADER[4]); b.set(x + 1, y, ADER[3]); b.set(x, y + 1, ADER[2]); b.ab(x + 1, y + 1, 0.4, 0)

    e = Rand('#08060c')
    WAND = F('#08060c', '#12101f', '#1a1a2e', '#291f3d', '#3e3e51')
    for v in range(TH):                                    # Höhlenwand mit buchtigem Fuß
        fuss = 8.5 + 2 * math.sin(v * 2 * math.pi / 50) + 1.4 * math.sin(v * 2 * math.pi / 20 + 1.3)
        for u in range(0, 14):
            if u < fuss:
                n = vn(u, v, 5, 7, 248, 30, TH)
                val = 0.5 + (n - 0.5) * 0.4 + (0.18 if u > fuss - 1.3 and K.LX < 0 else 0) - (0.2 if u > fuss - 1.3 and K.LX > 0 else 0)
                e.t(u, v, WAND, val if u else 0.45, 0.2 if u else 0)
            elif u < fuss + 2 and K.LX > 0:
                e.ab(u, v, 0.5 if u < fuss + 1 else 0.3)
    # Kristallstufen (Bündel von Spitzen) und Stalagmiten
    for (u0, v0, sp) in ((14, 13, ((-2.7, 7, 2.2), (0.6, 7, 2.2), (-1.9, 12, 3.0), (-0.5, 9, 2.6), (-1.2, 10, 2.8))),
                         (15, 45, ((-2.6, 6, 2.0), (0.4, 6, 2.0), (-1.7, 10, 2.6), (-0.8, 8, 2.4))),
                         (21, 76, ((-2.4, 5, 1.8), (-1.6, 8, 2.2), (-0.6, 6, 2.0)))):
        rund(e, u0, v0, 3.6, WAND, hoch=1, v=0.6, ry=2.6)
        for (w, lang, breit) in sp:
            ww = w if K.LX > 0 else math.pi - w            # rechts gespiegelt gezeigt: Bündel bleibt im Bild gleich geneigt
            splitter(e, u0, v0, ww, lang, breit)
    for (u, v, r) in ((12, 27, 3.2), (17, 30, 2.2), (13, 58, 2.8), (17, 62, 2.0), (24, 90, 2.4)):
        rund(e, u, v, r, F('#1a1a2e', '#291f3d', '#3e3e51', '#59606e', '#808898'), hoch=2, v=0.45, k=0.45)
        e.set(u - 0.3 * r * K.LX, v - 0.3 * r, '#9aa3b6')
    aussen(e, WAND[2])
    m = meta(0.1, [{'t': 'pulse', 'src': 'veins', 'period': 5600},
                   funkeln([(96, 50), (112, 60), (80, 40), (96, 31), (96, 69), (112, 40), (80, 60), (40, 20), (150, 62)], ['#ffffff', '#d6bbf1']),
                   staub(16, ['#59606e', '#7e7d9b', '#8066b2'], 0.5, 1)])
    return b, e, m, {'veins-lit': lit, 'veins-half': half}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 6) MOSAIK — Bibliotheks-Mosaik: tiefblaue Steinchen, Rautennetz mit Goldpunkten, Kompassrose; Rand: Regalsockel aus Nussholz, Kerzenleuchter,
#    Bücherstapel, Globus, Schriftrolle, Tintenfass
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
MBLAU = F('#00213f', '#14285a', '#223962', '#2b457e', '#405f8c', '#4e77ca')


def mosaik():
    b = Bild(TW, TH, weich=0)
    for y in range(TH):
        for x in range(TW):
            cx, cy = x // 4, y // 4
            qx, qy = (x // 2) * 2 + 1 - 96, (y // 2) * 2 + 1 - 50             # Kompassrose: feinere Steinchen (2 px), ohne Fugen
            dx, dy = qx / 3.3, qy / 3.3
            r, w = math.hypot(dx, dy), math.atan2(dy, dx)
            if r < 9.2:
                la, lq = max(abs(dx), abs(dy)), min(abs(dx), abs(dy))
                dg, dl = abs(abs(dx) - abs(dy)) / 1.414, (abs(dx) + abs(dy)) / 1.414
                reihe, v = MBLAU, 0.2
                if r >= 8.7:
                    reihe, v = MBLAU, 0.0
                elif r >= 7.7:
                    reihe, v = MESSING, 0.34
                elif r >= 6.7:
                    reihe, v = (ZIEGEL, 0.3) if int((w + math.pi) * 24 / (2 * math.pi)) % 2 else (OCKER, 0.45)
                elif r >= 6.3:
                    reihe, v = MESSING, 0.3
                elif lq < (6.2 - la) * 0.3 + 0.15:          # Hauptstrahlen N/O/S/W: eine Hälfte hell, eine dunkel
                    hell = (dx * dy > 0) if abs(dx) > abs(dy) else (dx * dy < 0)
                    reihe, v = MESSING, (0.62 if hell else 0.3)
                elif dg < (4.4 - dl) * 0.3 + 0.1:           # Nebenstrahlen
                    reihe, v = OCKER, (0.5 if (dx > 0) == (abs(dx) > abs(dy)) else 0.25)
                if r < 0.9:
                    reihe, v = ROT, 0.65
                b.t(x, y, reihe, v + (hsh(x // 2, y // 2, 254) - 0.5) * 0.1, 0)
                continue
            reihe, v = MBLAU, 0.36 + (vn(cx, cy, 8, 6, 251, 48, 25) - 0.5) * 0.12
            a, c = (cx + cy) % 8, (cx - cy) % 8
            if a == 0 or c == 0:                           # Rautennetz
                reihe, v = MBLAU, 0.14
            if a == 0 and c == 0:
                reihe, v = MESSING, 0.3
            if a == 4 and c == 4:
                reihe, v = MBLAU, 0.6
            tessera_m(b, x, y, reihe, v)
    e = Rand('#08060c')
    for v in range(TH):
        for u in range(0, 8):                              # Regalsockel: Nussholzbohlen laufen in v
            s = v % 50
            val = 0.06 if s == 0 else 0.5 + (vn(u * 9, v, 3, 22, 252, 270, TH) - 0.5) * 0.3 if u else 0.45
            if u in (3,):
                val = 0.12                                 # Profilrille
            if u == (7 if K.LX > 0 else 1):
                val -= 0.15
            if u == (1 if K.LX > 0 else 7):
                val += 0.12
            e.t(u, v, NUSS, val, 0.2 if u else 0)
        if K.LX > 0:
            e.ab(8, v, 0.5); e.ab(9, v, 0.3)
        for u in range(10, 13):                            # Läuferkante: roter Streifen mit Goldfaden
            e.t(u, v, ROT, 0.32 if u != 11 else 0.42, 0)
        e.t(13, v, MESSING, 0.4 if v % 4 < 2 else 0.25, 0)
    rund(e, 16.5, 10, 3.8, MESSING, hoch=2, v=0.45)        # Kerzenleuchter
    rund(e, 16.5, 10, 1.8, CREME, hoch=0, v=0.8, k=0.15)
    for i, (u0, v0, reihe, w, h) in enumerate(((10, 20, ROT, 9, 12), (12, 23, GRUEN, 9, 11), (11, 26, BLAU, 8, 11))):      # Bücherstapel
        kiste(e, u0, v0, w, h, reihe, hoch=2, v=0.5)
        for dv in range(1, h - 1):                         # Schnitt (Seiten) an der Schattenseite, Goldprägung
            e.t(u0 + (w - 1 if K.LX > 0 else 0), v0 + dv, CREME, 0.6, 0)
        if i == 2:
            e.rt(u0 + 2, v0 + 2, u0 + w - 2, v0 + 3, MESSING, 0.6, 0)
            e.rt(u0 + 2, v0 + 7, u0 + w - 2, v0 + 8, MESSING, 0.5, 0)
    wulst(e, 16, 50, 6.4, 5.4, MESSING, hoch=2, v=0.5)     # Globus im Messingring
    rund(e, 16, 50, 5, F('#14285a', '#223962', '#2f539d', '#4e82cb', '#89abdc'), hoch=0, v=0.5, k=0.4)
    for (du, dv) in ((-2, -2), (-1, -2), (-2, -1), (-1, -1), (0, -1), (-1, 0), (1, 1), (2, 1), (1, 2), (2, 2), (2, 0), (-3, 2)):
        e.set(16 + du * K.LX, 50 + dv, '#5b9438' if du + dv < 0 else '#3a5a25')
    stab(e, 15, 62, 21, 68, CREME, dick=3, hoch=1, v=0.7)   # Schriftrolle
    e.set(15, 62, ROT[4]); e.set(21, 68, ROT[4])
    rund(e, 19, 76, 2.4, STAHL, hoch=1, v=0.35)            # Tintenfass und Feder
    e.set(19, 76, '#08060c')
    linie(e, 21, 74, 26, 70, '#e2d8cb')
    rund(e, 22, 87, 3, MESSING, hoch=2, v=0.45)            # zweiter Leuchter
    rund(e, 22, 87, 1.5, CREME, hoch=0, v=0.8, k=0.15)
    aussen(e, lambda v: NUSS[0] if v % 50 == 0 else NUSS[3])
    m = meta(KEIN_DIM, [{'t': 'flameE', 'x': 16.5, 'y': 9, 'small': True}, {'t': 'flameE', 'x': 22, 'y': 86, 'small': True},
                   funkeln([(98, 52), (98, 28), (74, 52), (122, 52), (98, 76), (66, 20), (130, 84), (130, 20), (66, 84)], ['#fff196', '#fbe181']),
                   staub(12, ['#886c44', '#a89370'], 0.5, 1)])
    return b, e, m, {}


def tessera_m(b, x, y, reihe, v, pitch=4):
    """Mosaikstein 3×3 mit dunkler Fuge (blaues Feld: Fuge fast schwarz), Lichtpunkt oben links."""
    if x % pitch == pitch - 1 or y % pitch == pitch - 1:
        b.set(x, y, MBLAU[0])
        return
    vv = v + (hsh(x // pitch, y // pitch, 253) - 0.5) * 0.1
    if x % pitch == 0 and y % pitch == 0:
        vv += 0.1
    b.t(x, y, reihe, vv, 0)


FELDER = {'stein': stein, 'sand': sand, 'tempel': tempel, 'hof': hof, 'kristall': kristall, 'mosaik': mosaik}


def main(argv):
    wahl = [a for a in argv if not a.startswith('-')] or list(FELDER)
    aus = os.environ.get('PP_BF_ZIEL') or os.path.join(K.WURZEL, 'public', 'bf')      # PP_BF_ZIEL: Probebacken in einen anderen Ordner
    for fid in wahl:
        b, e, m, masken = FELDER[fid]()
        K.LX = -1                                          # rechtes Randstück: gleiche Anordnung (u = 0 außen), für das Licht von links im Bild schattiert
        try:
            e_r = FELDER[fid]()[1]
        finally:
            K.LX = 1
        ziel = os.path.join(aus, fid)
        os.makedirs(ziel, exist_ok=True)
        b.speichern(os.path.join(ziel, 'bg.png'))
        e.speichern(os.path.join(ziel, 'edge_l.png'))
        e_r.speichern(os.path.join(ziel, 'edge_r.png'))
        m['edgeR'] = True
        for alt in os.listdir(ziel):                       # verwaiste Puls-Masken früherer Fassungen entfernen
            if alt.endswith(('-lit.png', '-half.png')) and alt[:-4] not in masken:
                os.remove(os.path.join(ziel, alt))
        for name, mk in masken.items():
            mk.speichern(os.path.join(ziel, name + '.png'))
        if masken:
            m['overlays'] = sorted(masken)
        m['lum'] = lum(b)
        with open(os.path.join(ziel, 'meta.json'), 'w', encoding='utf-8') as fh:
            json.dump(m, fh, ensure_ascii=False)
        print(fid, 'lum', m['lum'])


if __name__ == '__main__':
    main(sys.argv[1:])
