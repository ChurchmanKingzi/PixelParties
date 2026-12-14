# -*- coding: utf-8 -*-
"""Idle-Animation für den Ascended Hero „Future Tech Mecha Pilot Heinz“.

Quellen (vom Nutzer geschickt, 79×65 bzw. 75×65; Bild ohne Flammen liegt um 4 px nach rechts versetzt und deckt sich sonst pixelgenau):
  src/future-tech-mecha-pilot-heinz-body.png    der Mecha ohne Flammen (auf 79×65 gelegt)
  src/future-tech-mecha-pilot-heinz-flames.png  nur die Düsenflammen (847 Pixel, alle hinter dem Körper)

Aufruf:   python3 heinz_mecha.py <tag> [ms]

Was ist was (x/y im 79×65-Bild):
* Flammen: aus den beiden Flügeldüsen (links x 0–22, rechts x 56–75, y 0–39), Farben (247,245,184) Kern, (246,231,14) gelb,
  (244,123,34) orange, (202,44,41) rot; die roten Zungen hängen unten (y 30–39).
* Bohrer auf dem Kopf: Kegel x 33–44, y 1–13, Streifen in (204,204,204)/(153,153,153)/(102,102,102), Umriss (51,51,51).
* Brust: fünf rote 2×2-Elemente aus (150,0,0)/(255,0,0) bei (31–32, 24–25), (43–44, 24–25), (37–38, 28–29), (31–32, 29–30), (43–44, 29–30);
  Goldteile (255,247,153)/(255,235,0)/(255,225,0)/(238,188,0) an Brust und Bauch.
* Große Laserkanone (links unten, x 8–25, y 26–60): Mündung = schwarze Scheibe (0,0,0) bei x 9–16, y 54–59, weist nach unten; rote Lichter
  (255,0,0) bei x 19–20, y 41–47.
* Kleine Waffe am (vom Betrachter) rechten Arm: x 59–78, y 14–29, Mündung rechts bei x 78, y 15–16.
* Beine: links x 24–36, rechts x 40–52, Knie bei y ≈ 49, Füße bis y 64.

Ablauf (48 Frames à 70 ms = 3,4 s; Frame 0 = Original):
* Fliegen: der ganze Mecha steigt und sinkt durchgehend (zwei Wellen je Loop, bis 2 px) — er schwebt auf seinem Düsenantrieb.
* Flammen lodern KOMPLETT Frame für Frame aus Kugeln gebaut (siehe Abschnitt „Feuer“): der ganze Flammenbereich besteht aus Kugeln,
  die nach unten strömen, wachsen, schrumpfen und vergehen — Umriss, Zungen und Kern ändern sich in jedem Frame; Farbe aus der Form.
* Beine baumeln leicht: die Unterschenkel schwingen ab dem Knie gegeneinander bis 1 px seitlich und hängen dem Steigen/Sinken nach.
* Bohrer dreht sich: die Streifen jeder Bohrerzeile laufen 1 px je Frame zur Seite (Drehung).
* Brust: die roten Elemente leuchten pulsierend auf (dunkel → rot → hell); über das Gold läuft zweimal je Loop ein schräger Glanz.
* Laserkanone: zweimal je Loop lädt sie auf (Mündung glüht von innen rot, die Lichter am Lauf blinken) und feuert einen dicken roten
  Laserstrahl (weißlicher Kern, rote Ränder) schräg nach unten — er beginnt IN der Mündungsscheibe (Strahl und Rohr hängen zusammen), dazu viele Funken-Partikel; der Strahl wird danach dünner
  und verlischt, die Funken fliegen weiter und vergehen.
* Armwaffe: zweimal je Loop (zeitversetzt zum Laser) eine Salve aus drei Kugeln mit Mündungsfeuer, schräg nach rechts oben —
  genau auf der Laufachse der Waffe (1 : −0,5, aus der Mitte der Bohrung gemessen), Mündungsfeuer mit seinem Kern in der Mündungsfläche (78 | 15).
Partikel/Kugeln/Strahl liegen nie auf der Figur (dort werden sie nicht gezeichnet).
"""
import math
import sys

import numpy as np
from PIL import Image

from anim_common import rgb, save_outputs

BODY = np.array(Image.open('src/future-tech-mecha-pilot-heinz-body.png').convert('RGBA')).astype(int)
FIRE = np.array(Image.open('src/future-tech-mecha-pilot-heinz-flames.png').convert('RGBA')).astype(int)
SH, SW = BODY.shape[:2]
PL, PR, PT, PB = 8, 20, 5, 26
H, W = SH + PT + PB, SW + PL + PR
N = 48

UMRISS = rgb('333333')
F_KERN, F_GELB, F_ORANGE, F_ROT = rgb('f7f5b8'), rgb('f6e70e'), rgb('f47b22'), rgb('ca2c29')
FEUER = [F_KERN, F_GELB, F_ORANGE, F_ROT]
GOLD = [rgb('eebc00'), rgb('ffe100'), rgb('ffeb00'), rgb('fff799'), rgb('ffffff')]
ROT_D, ROT_H, ROT_GLUT = rgb('960000'), rgb('ff0000'), rgb('ff8a8a')
WEISS = rgb('ffffff')


def farbe(a, x, y):
    return tuple(int(v) for v in a[y, x])


def rnd(k, i):
    v = math.sin(k * 12.9898 + i * 78.233) * 43758.5453
    return v - math.floor(v)


# --- Teile -----------------------------------------------------------------------------------------------------------
DRILL = [(x, y) for y in range(2, 13) for x in range(33, 45)
         if BODY[y, x, 3] and farbe(BODY, x, y)[:3] in ((204, 204, 204), (153, 153, 153), (102, 102, 102))]
DRILL_ROWS = {}
for x, y in DRILL:
    DRILL_ROWS.setdefault(y, []).append(x)
GEMS = [(x, y) for y in range(23, 32) for x in range(29, 47) if farbe(BODY, x, y)[:3] in ((150, 0, 0), (255, 0, 0))]
assert len(GEMS) == 20, len(GEMS)
GOLD_PX = [(x, y) for y in range(SH) for x in range(SW) if BODY[y, x, 3] and farbe(BODY, x, y) in GOLD[:4]]
MUENDUNG = [(x, y) for y in range(54, 60) for x in range(9, 17) if farbe(BODY, x, y)[:3] == (0, 0, 0)]
KANONE_LICHT = [(x, y) for y in range(40, 48) for x in range(18, 22) if farbe(BODY, x, y)[:3] == (255, 0, 0)]
KNIE = 49
BEIN_L = (22, 37)
BEIN_R = (39, 54)


# --- Zeitplan ---------------------------------------------------------------------------------------------------------
def bob(i):
    return -int(round(2.0 * math.sin(2 * math.pi * 2 * i / N)))


LASER = [6, 30]                                          # Start der Ladephase
BULLETS = [16, 40]                                       # Start der Salve


def laser_t(i):
    for s in LASER:
        t = i - s
        if 0 <= t < 18:
            return t
    return None


# --- Bausteine --------------------------------------------------------------------------------------------------------
def koerper(i):
    b = BODY.copy()
    # Bohrer dreht sich
    for y, xs in DRILL_ROWS.items():
        xs = sorted(xs)
        cols = [b[y, x].copy() for x in xs]
        n = len(cols)
        for k, x in enumerate(xs):
            b[y, x] = cols[(k - i) % n]
    # Brust leuchtet (Periode 16): 0 dunkel, 1 normal, 2 hell
    p = math.sin(2 * math.pi * i / 16)
    stufe = 0 if p < -0.5 else (2 if p > 0.5 else 1)
    for x, y in GEMS:
        c = farbe(BODY, x, y)[:3]
        if stufe == 0:
            b[y, x] = ROT_D
        elif stufe == 2:
            b[y, x] = ROT_H if c == (150, 0, 0) else ROT_GLUT
    # Goldglanz: schräges Band (x + y) läuft durch, zweimal je Loop
    for start in (0, 24):
        t = i - start
        if 0 <= t < 14:
            k = 50 + 3 * t
            for x, y in GOLD_PX:
                d = abs((x + y) - k)
                if d <= 2:
                    j = GOLD.index(farbe(BODY, x, y))
                    b[y, x] = GOLD[min(4, j + (2 if d == 0 else 1))]
    # Laser: Mündung glüht, Lichter blinken
    t = laser_t(i)
    if t is not None and t < 12:
        r = min(3.5, 0.8 + 0.9 * t) if t < 4 else (3.5 if t < 10 else 1.5)
        cx, cy = 12.5, 56.5
        for x, y in MUENDUNG:
            d = math.hypot(x - cx, y - cy)
            if d <= r:
                b[y, x] = F_KERN if d < r - 2 else (ROT_GLUT if d < r - 1 else ROT_H)
        if t < 4 and t % 2 == 0:
            for x, y in KANONE_LICHT:
                b[y, x] = ROT_GLUT
    # Beine baumeln (Unterschenkel ab dem Knie)
    phase = 2 * math.pi * 2 * i / N - 1.0
    out = b.copy()
    for (x0, x1), s in ((BEIN_L, 1), (BEIN_R, -1)):
        out[KNIE:, x0:x1 + 1] = 0
        for y in range(KNIE, SH):
            f = (y - KNIE + 1) / (SH - KNIE)
            dx = int(round(1.2 * f * s * math.sin(phase + (0.6 if s < 0 else 0))))
            for x in range(x0, x1 + 1):
                if b[y, x, 3]:
                    out[y, x + dx] = b[y, x]
    # offene Kanten der Beine schließen
    m = out[:, :, 3] > 0
    for y in range(KNIE, SH):
        for x in range(BEIN_L[0] - 1, BEIN_R[1] + 2):
            if m[y, x] and out[y, x, :3].tolist() != list(UMRISS[:3]):
                for dx, dy in ((1, 0), (-1, 0), (0, 1)):
                    X, Y = x + dx, y + dy
                    if 0 <= X < SW and 0 <= Y < SH and not m[Y, X]:
                        out[Y, X] = UMRISS
    return out


FEUER_MASKE = FIRE[:, :, 3] > 0
KOERPER_MASKE = BODY[:, :, 3] > 0


# --- Feuer: KOMPLETT Frame für Frame aus Kugeln gebaut (wie im Feuer-Tutorial des Nutzers) --------------------------------
# Nichts an der Flamme ist starr: der ganze Bereich der gezeichneten Flamme ist dicht mit Kugel-Quellen belegt (Raster 3 px). Jede Kugel
# strömt nach unten (Jetpack: der Schub drückt nach unten gegen den Boden; die Kugeln beschleunigen, sind hochkant, die unteren Quellen
# strömen weit über die gezeichnete Flamme hinaus — der Strahl reicht bis 14 px tiefer), wird schnell groß und langsam klein, pendelt leicht seitlich und vergeht; jede
# Quelle hat ihren eigenen Takt (12 oder 16 Frames, teilen den Loop) und ihre eigene Phase. Die Vereinigung aller Kugeln ist in jedem
# Frame eine neue Flammenform — Umriss, Zungen und Kern bewegen sich. Die Form bleibt in der Hülle der gezeichneten Flamme (1 px Spiel,
# unten 14 px Schubstrahl). Farbe aus der Form: Abstand zum freien Rand → rot, orange, gelb, heller Kern; nach unten verglüht der Strahl; im Kern laufen
# wellige Gelbstreifen nach unten.
_UNTEN = {x: int(np.nonzero(FEUER_MASKE[:, x])[0].max()) for x in range(SW) if FEUER_MASKE[:, x].any()}


def _dehne(m, n, unten=0):
    out = m.copy()
    for _ in range(n):
        p = np.pad(out, 1)
        out = out | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    for _ in range(unten):
        out[1:] |= out[:-1].copy()
    return out


HUELLE = _dehne(FEUER_MASKE, 1) | _dehne(FEUER_MASKE, 1, unten=14)     # kaum seitlich/oben, aber 14 px nach UNTEN (Schubstrahl)
# Innerer Kern (gezeichnete Flamme 4 px nach innen geschrumpft): bleibt gefüllt, damit die Flamme nie löchrig wird; sein Rand liegt
# tief im Inneren — der ganze sichtbare Umriss und alle Farbbänder entstehen aus den Kugeln.
KERN = ~_dehne(~FEUER_MASKE & ~KOERPER_MASKE, 4) & FEUER_MASKE
QUELLEN = []
for y in range(0, SH, 3):
    for x in range(0, SW, 3):
        if FEUER_MASKE[y, x] or (y + 1 < SH and FEUER_MASKE[y + 1, x]):
            k = len(QUELLEN)
            per = (12, 16)[int(rnd(k, 1) * 2)]
            QUELLEN.append((x + 0.5 * rnd(k, 2), y - 2.0, per, int(rnd(k, 3) * per), 2.8 + 1.4 * rnd(k, 4),
                            6 + 6 * rnd(k, 5) + (8 if y >= _UNTEN.get(x, 0) - 10 else 0), k))   # untere Quellen strömen weit nach unten


def _radius(u, r0):
    """Kugelgröße über die Lebenszeit u ∈ [0, 1): schnell groß (Spitze bei u = 0,3), dann langsam kleiner."""
    return r0 * (0.45 + 0.55 * u / 0.3) if u < 0.3 else r0 * (1 - 0.7 * (u - 0.3) / 0.7)


def flammen(i, steigt):
    m = KERN.copy()
    for x0, y0, per, ph, r0, weg, k in QUELLEN:
        u = ((i + ph) % per) / per
        cy = y0 + (u ** 1.3) * (weg + (2 if steigt else 0))       # beschleunigt nach unten (Schub)
        cx = x0 + 0.6 * math.sin(2 * math.pi * u + k * 1.7)
        r = _radius(u, r0)
        for yy in range(max(0, int(cy - r - 1)), min(SH, int(cy + r + 2))):
            for xx in range(max(0, int(cx - r - 1)), min(SW, int(cx + r + 2))):
                if ((xx - cx) * 1.15) ** 2 + ((yy - cy) * 0.75) ** 2 <= r * r:     # hochkant: Zungen zeigen nach unten
                    m[yy, xx] = True
    m &= HUELLE
    # Abstand zum freien Rand (Körper zählt nicht als Rand: dort geht das Feuer dahinter weiter)
    frei = ~m & ~KOERPER_MASKE
    d = np.full((SH, SW), 99)
    front = [(y, x) for y, x in zip(*np.nonzero(m)) if any(
        not (0 <= y + dy < SH and 0 <= x + dx < SW) or frei[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for y, x in front:
        d[y, x] = 1
    stufe = 1
    while front and stufe < 6:
        neu = []
        for y, x in front:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                Y, X = y + dy, x + dx
                if 0 <= Y < SH and 0 <= X < SW and m[Y, X] and d[Y, X] > stufe + 1:
                    d[Y, X] = stufe + 1
                    neu.append((Y, X))
        front, stufe = neu, stufe + 1
    f = np.zeros_like(FIRE)
    t = 2 * math.pi * i
    for y, x in zip(*np.nonzero(m)):
        # Hitze: tief im Inneren und nahe der Düse oben heiß, nach unten kühler (röter) — der Strahl verglüht nach unten
        dd = int(d[y, x]) - max(0, y - (_UNTEN.get(x, y) - 10)) // 4
        if dd <= 1:
            c = F_ROT
        elif dd == 2:
            c = F_ORANGE
        elif dd <= 4:
            c = F_GELB
        else:
            welle = math.sin(0.55 * y - t / 8 + 0.45 * x + 1.6 * math.sin(0.35 * x - t / 16))
            c = F_GELB if welle > 0.9 else F_KERN                # wellige Gelbstreifen im Kern, laufen nach unten
        f[y, x] = c
    return f


def setze(out, x, y, c, ueber=None):
    """Pixel nur auf freien Hintergrund setzen; `ueber` = (x0, y0, x1, y1) Leinwand-Rechteck, in dem auch die Figur übermalt wird
    (Mündung: der Strahl kommt AUS dem Rohr)."""
    if not (1 <= x < W - 1 and 1 <= y < H - 1):
        return
    if out[y, x, 3] and not (ueber and ueber[0] <= x <= ueber[2] and ueber[1] <= y <= ueber[3]):
        return
    out[y, x] = c


def laser(out, i, oy):
    t = laser_t(i)
    if t is None or t < 4:
        return
    t -= 4                                                 # 0 … 13
    ox, oyy = PL + 12.5, PT + oy + 57.0                    # Mitte der Mündungsscheibe: Strahl kommt aus dem Rohr
    muendung = (PL + 8, PT + oy + 54, PL + 17, PT + oy + 61)
    dxv, dyv = -0.27, 1.0
    nrm = math.hypot(dxv, dyv)
    dxv, dyv = dxv / nrm, dyv / nrm
    nx, ny = dyv, -dxv                                     # quer
    breite_max = 4.6
    laenge = [8, 16, 23, 23, 23, 23, 23, 23, 18, 10][t] if t < 10 else 0
    breite = [3.0, 4.2, 4.6, 4.6, 4.6, 4.2, 3.4, 2.4, 1.4, 0.7][t] if t < 10 else 0
    if laenge:
        for yy in range(H):
            for xx in range(W):
                vx, vy = xx - ox, yy - oyy
                s = vx * dxv + vy * dyv
                q = abs(vx * nx + vy * ny)
                if -0.5 <= s <= laenge + 3 and q <= breite:
                    # dicker ROTER Strahl: schmaler heller Kern, breiter roter Leib, dunkelroter Rand
                    if q <= 0.6 and breite > 2:
                        c = WEISS
                    elif q <= 1.4 and breite > 2:
                        c = ROT_GLUT
                    elif q <= breite - 0.9:
                        c = ROT_H
                    else:
                        c = F_ROT
                    if s > laenge + 1 and q > breite - 1.2:
                        c = F_ROT
                    setze(out, xx, yy, c, ueber=muendung if q <= min(breite, 3.6) else None)
    # Funken: entstehen am Strahl und an der Mündung, fliegen quer weg, vergehen
    for k in range(60):
        geburt = k % 10
        alter = t - geburt
        if alter < 0 or alter > 6:
            continue
        s = 1 + rnd(k, 3) * 21
        seite = 1 if k % 2 else -1
        v = 0.8 + rnd(k, 5) * 1.4
        px = ox + dxv * s + nx * seite * (breite_max + 1 + v * alter) + dxv * alter * 0.6
        py = oyy + dyv * s + ny * seite * (breite_max + 1 + v * alter) + dyv * alter * 0.6
        c = [WEISS, F_KERN, F_GELB, ROT_GLUT, ROT_H, ROT_H, F_ROT][min(6, alter)]
        setze(out, int(round(px)), int(round(py)), c)


KUGEL_DIR = (1.0, -0.5)                                  # Laufachse der Armwaffe (Mitte der Bohrung: x 76 → y 15,5, x 74 → 16,5, x 72 → 17,5)


def kugeln(out, i, oy):
    n = math.hypot(*KUGEL_DIR)
    dx_, dy_ = KUGEL_DIR[0] / n, KUGEL_DIR[1] / n
    mx, my = PL + 78.0, PT + oy + 15.0                     # Mitte der Mündungsfläche (x 78, y 14–16): Kern des Mündungsfeuers IN der Mündung
    muendung = (PL + 78, PT + oy + 14, PL + 78, PT + oy + 16)
    for s in BULLETS:
        for start in (s, s + 3, s + 6):
            t = i - start
            if t < 0 or t > 5:
                continue
            if t == 0:                                     # Mündungsfeuer, entlang der Laufrichtung
                for a, q, c in ((0, 0, WEISS), (1, 0, F_KERN), (2, 0, F_GELB), (3, 0, F_ORANGE), (0.5, 1, F_GELB), (0.5, -1, F_GELB),
                                (1.5, 1, F_ORANGE), (1.5, -1, F_ORANGE)):
                    setze(out, int(round(mx + dx_ * a - dy_ * q)), int(round(my + dy_ * a + dx_ * q)), c, ueber=muendung)
            else:
                a0 = 2 + 5 * (t - 1)                       # 5 px je Frame
                for a, c in ((-1, F_ROT), (0, F_ORANGE), (1, F_GELB), (2, F_KERN), (3, WEISS)):
                    setze(out, int(round(mx + dx_ * (a0 + a))), int(round(my + dy_ * (a0 + a))), c)


def frame(i):
    out = np.zeros((H, W, 4), int)
    oy = bob(i)
    steigt = bob((i + 1) % N) < oy
    if i == 0:
        f, b = flammen(i, False), BODY
    else:
        f, b = flammen(i, steigt), koerper(i)
    for lay in (f, b):
        m = lay[:, :, 3] > 0
        out[PT + oy:PT + oy + SH, PL:PL + SW][m] = lay[m]
    laser(out, i, oy)
    kugeln(out, i, oy)
    return out


if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else 'v'
    frames = [frame(i) for i in range(N)]
    save_outputs(f'heinz_mecha_idle_{tag}', frames, int(sys.argv[2]) if len(sys.argv) > 2 else 70, scale=5, check_edges=True)
