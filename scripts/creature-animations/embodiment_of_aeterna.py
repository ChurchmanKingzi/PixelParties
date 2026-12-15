# -*- coding: utf-8 -*-
"""Idle-Animation für „Embodiment of Aeterna“ (Creature, Lv 9) — ein Golem in Form einer Pyramide, der Seelen frisst und wieder ausspuckt.

Quellen (vom Nutzer geschickt):
  src/embodiment-of-aeterna.png         die Pyramide (108×54): Kreuzaugen aus (28,0,0) mit rotem 2×2-Kern (130,0,0) bei (42–43, 25–26)
                                        und (64–65, 25–26); Maul x 40–67, y 36–47: Zahnreihen (grau/schwarz gestreift) oben (y 36–38)
                                        und unten (y 44–47), Schlund (13,0,0).
  src/embodiment-of-aeterna-seelen.png  acht Seelen (85×70, je eine kleine Figur mit farbigem Umriss: lila, gelb, rot, rot, grün, blau,
                                        weiß, schwarz) — werden als 8 Sprites ausgeschnitten.
  src/embodiment-of-aeterna-licht.png   lila Lichteffekt (174×121, weiche Alpha): je ein senkrechter Strahl durch jedes Auge und ein
                                        waagerechter durch beide; maßstabsgleich zur Pyramide (Strahlen 22 px auseinander wie die Augen),
                                        um (−34,5 | −35,5) versetzt.

Aufruf:   python3 embodiment_of_aeterna.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/embodiment-of-aeterna.png + .json

Pixelart statt weicher Transparenz (Grafik-Regel):
* Seelen „halbtransparent“: 2×2-Schachbrett (jedes zweite Pixel), am Seelen-Sprite verankert (kein Flimmern beim Fliegen).
* Lichteffekt: die weiche Alpha wird in drei Lila-Stufen mit 4×4-Bayer-Dither gerastert (hell (176,128,255) / Mitte (92,20,197) /
  dunkel (58,10,128)); Stärke und Reichweite ändern sich je Frame: beim Glimmen nur ein kurzes Kreuz um jedes Auge, beim Aufflammen
  (Kauen) lange Strahlen — die Strahlen laufen mit dem Abstand zum Auge aus.

Ablauf (96 Frames à 70 ms = 6,7 s; Frame 0 = Ruhe: Maul wie gezeichnet, Seelen kreisen):
* Frame 0–35: die acht Seelen schweben auf einer Ellipse um Aeterna (hinten hinter, vorn vor der Pyramide), jede mit eigenem
  Squash & Stretch und leichtem Wiegen (Drehung ±12°, Nächster Nachbar); die Augen glimmen, das Licht pulsiert schwach.
* Frame 32–40: das Maul geht langsam weit auf.
* Frame 38–64: Aeterna saugt die Seelen nacheinander ein: jede verlässt die Bahn, fliegt beschleunigt ins Maul, wird dabei in
  Flugrichtung gestreckt und schrumpft auf einen Punkt.
* Frame 64–80: das Maul schließt sich langsam, Aeterna kaut (Maul zu – halb – zu); die Augen leuchten hell, das lila Licht flammt auf.
* Frame 80–95: das Maul geht wieder auf, Aeterna spuckt die Seelen nacheinander aus (er belebt Creatures wieder): sie schießen aus dem Maul,
  wachsen wieder auf ihre Größe und fliegen zurück auf ihre Bahn — genau dorthin, wo sie in Frame 0 stehen (nahtlose Schleife).
"""
import math
import sys
from collections import deque

import numpy as np

import anim_lib as L

N, MS = 96, 70
SLUG, KARTE = 'embodiment-of-aeterna', 'Embodiment of Aeterna'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 26, 26, 22, 24
H, W = sh + PT + PB, sw + PL + PR

LICHT_HELL, LICHT, LICHT_DUNKEL = (176, 128, 255), (92, 20, 197), (58, 10, 128)
AUGE_HELL, AUGE_GLUT = (255, 60, 60), (255, 170, 170)
SCHLUND = (13, 0, 0)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0


def farbe(a, x, y):
    return tuple(int(v) for v in a[y, x, :3])


# --- Seelen ausschneiden ------------------------------------------------------------------------------------------------
_s = L.lade('embodiment-of-aeterna-seelen')
_m = _s[..., 3] > 0
_lab = -np.ones(_m.shape, int)
SEELEN = []
for y in range(_m.shape[0]):
    for x in range(_m.shape[1]):
        if _m[y, x] and _lab[y, x] < 0:
            q = deque([(x, y)]); _lab[y, x] = len(SEELEN); pts = []
            while q:
                px, py = q.popleft(); pts.append((px, py))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        X, Y = px + dx, py + dy
                        if 0 <= X < _m.shape[1] and 0 <= Y < _m.shape[0] and _m[Y, X] and _lab[Y, X] < 0:
                            _lab[Y, X] = len(SEELEN); q.append((X, Y))
            xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
            t = np.zeros((max(ys) - min(ys) + 1, max(xs) - min(xs) + 1, 4), np.uint8)
            for px, py in pts:
                t[py - min(ys), px - min(xs)] = _s[py, px]
            SEELEN.append(t)
assert len(SEELEN) == 8, len(SEELEN)
SEELEN_FARBEN = sorted({tuple(int(v) for v in p[:3]) for t in SEELEN for p in t.reshape(-1, 4) if p[3]})

# --- Maul ---------------------------------------------------------------------------------------------------------------
_yy, _xx = np.mgrid[0:sh, 0:sw]
_dunkel = (spr[..., :3].astype(int).sum(2) < 60) | ((spr[..., 0] == spr[..., 1]) & (spr[..., 1] == spr[..., 2]))
MAUL = _dunkel & (_xx >= 39) & (_xx <= 68) & (_yy >= 36) & (_yy <= 47) & (spr[..., 3] > 0)
MAUL_MY = 41.5
MAUL_MITTE = (54.0, 41.5)


def haut(y):
    """Hautfarbe der Pyramide in Zeile y, links neben dem Maul (füllt frei werdende Maulstellen)."""
    return farbe(spr, 37, y)


def maul(a, k):
    """k > 0: Kiefer schließen sich (obere Hälfte k px runter, untere k px hoch; frei werdende Stellen am Rand in Hautfarbe);
    k < 0: Maul weiter auf (Hälften |k| px auseinander, Spalt in der Mitte Schlund)."""
    if k == 0:
        return
    src = a.copy()
    ys, xs = np.nonzero(MAUL)
    ziel = {}
    for y, x in zip(ys, xs):
        oben = y < MAUL_MY
        ny = y + k if oben else y - k
        if (ny < MAUL_MY) == oben:                             # über die Mitte hinaus geschoben → verschwindet dahinter
            ziel[(x, ny)] = src[y, x]
    if k > 0:
        for y, x in zip(ys, xs):
            a[y, x] = (*haut(y), 255)
    else:
        lo, hi = int(MAUL_MY - 0.5) + k + 1, int(MAUL_MY + 0.5) - k - 1
        for y, x in zip(ys, xs):
            if lo <= y <= hi:
                a[y, x] = (*SCHLUND, 255)
    for (x, y), c in ziel.items():
        if 0 <= y < sh:
            a[y, x] = c


def maul_k(i):
    if 32 <= i < 41:
        return -int(round(2 * (i - 32) / 8))                  # langsam weit auf
    if 41 <= i < 64:
        return -2
    if 64 <= i < 80:                                         # langsam zu, kauen
        return [-1, 0, 1, 2, 3, 4, 5, 5, 4, 5, 5, 3, 5, 5, 5, 4][i - 64]
    if 80 <= i < 96:                                         # langsam wieder auf, ausspucken, zurück in Ruhe
        return [3, 1, -1, -2, -2, -2, -2, -2, -2, -2, -1, -1, -1, 0, 0, 0][i - 80]
    return 0


# --- Augen und Licht ----------------------------------------------------------------------------------------------------
AUGEN_KERN = [(x, y) for x, y in ((42, 25), (43, 25), (42, 26), (43, 26), (64, 25), (65, 25), (64, 26), (65, 26))]
_licht = L.lade('embodiment-of-aeterna-licht').astype(float)
LICHT_ALPHA = _licht[..., 3] / 255.0
LICHT_DX, LICHT_DY = -34, -35                                # Lichtbild-Pixel (x, y) liegt auf Sprite-Pixel (x + dx, y + dy)


def glut(i):
    """Stärke des Leuchtens 0…1,3: schwaches Pulsieren beim Kreisen, Aufflammen beim Kauen, Blitz beim Ausspucken."""
    basis = 0.55 + 0.15 * math.sin(2 * math.pi * i / 24)
    if 62 <= i < 80:
        basis = 0.6 + 0.6 * min(1.0, (i - 62) / 6)
    elif 80 <= i < 90:
        basis = 1.2 - 0.6 * (i - 80) / 10
    return basis


def licht_ebene(i):
    g = glut(i)
    out = L.leer(H, W)
    a = LICHT_ALPHA * min(1.15, g)
    reich = 6 + 26 * max(0.0, g - 0.3)                        # Reichweite der Strahlen: kurz beim Glimmen, lang beim Aufflammen
    lh, lw = a.shape
    for y in range(lh):
        ty = y + LICHT_DY + PT
        if not 1 <= ty < H - 1:
            continue
        for x in range(lw):
            sx_, sy_ = x + LICHT_DX, y + LICHT_DY             # Sprite-Koordinaten
            dist = min(math.hypot(sx_ - ex, sy_ - 25.5) for ex in (42.5, 64.5))
            v = a[y, x] * math.exp(-(dist / reich) ** 2)        # Strahlen laufen mit dem Abstand zum Auge aus
            if v < 0.12:
                continue
            tx = x + LICHT_DX + PL
            if not 1 <= tx < W - 1:
                continue
            b = BAYER[ty % 4, tx % 4]
            if v >= 0.95:
                c = LICHT_HELL
            elif v >= 0.6:
                c = LICHT if b < (v - 0.6) / 0.35 + 0.5 else LICHT_DUNKEL
            elif b < v / 0.6:
                c = LICHT_DUNKEL if v < 0.35 else LICHT
            else:
                continue
            out[ty, tx] = (*c, 255)
    return out


# --- Seelen-Bahnen ------------------------------------------------------------------------------------------------------
BAHN_MITTE = (54.0, 30.0)
RX, RY = 66.0, 30.0
OMEGA = 2 * math.pi / N                                      # eine Runde je Loop (langsam, feierlich)
SAUG_START = [38 + 3 * j for j in range(8)]                  # Einsaugen: 8 Frames je Seele
SAUG_DAUER = 8
SPUCK_START = [81 + int(round(1.2 * j)) for j in range(8)]   # Ausspucken: alle sind bis Frame 95 zurück auf der Bahn
SPUCK_DAUER = 7


def bahn(j, i):
    th = 2 * math.pi * j / 8 + OMEGA * i
    return BAHN_MITTE[0] + RX * math.cos(th), BAHN_MITTE[1] + RY * math.sin(th), math.sin(th) > 0


def seele_zustand(j, i):
    """(x, y, Skalierung, Streck-Richtung oder None, vorn?) oder None, wenn die Seele gerade im Maul ist."""
    s0, s1 = SAUG_START[j], SPUCK_START[j]
    if i < s0 or i >= s1 + SPUCK_DAUER:
        x, y, vorn = bahn(j, i % N)
        return x, y, 1.0, None, vorn
    if i < s0 + SAUG_DAUER:                                  # Einsaugen
        u = (i - s0) / SAUG_DAUER
        bx, by, _ = bahn(j, s0)
        e = u ** 1.8
        x, y = bx + (MAUL_MITTE[0] - bx) * e, by + (MAUL_MITTE[1] - by) * e
        return x, y, max(0.15, 1 - u), (MAUL_MITTE[0] - bx, MAUL_MITTE[1] - by), True
    if i < s1:
        return None
    u = (i - s1) / SPUCK_DAUER                               # Ausspucken: zurück an die Bahnstelle von Frame (s1 + Dauer) mod N
    bx, by, _ = bahn(j, (s1 + SPUCK_DAUER) % N)
    e = 1 - (1 - u) ** 1.8
    x, y = MAUL_MITTE[0] + (bx - MAUL_MITTE[0]) * e, MAUL_MITTE[1] + (by - MAUL_MITTE[1]) * e
    return x, y, min(1.0, 0.2 + u), (bx - MAUL_MITTE[0], by - MAUL_MITTE[1]), True


def verformen(t, sx, sy, winkel):
    """Nächster-Nachbar-Skalierung (sx, sy) und Drehung um die Mitte (Rückwärtsabbildung, keine Mischfarben)."""
    h, w = t.shape[:2]
    nh, nw = max(1, int(round(h * sy))) + 4, max(1, int(round(w * sx))) + 4
    out = np.zeros((nh, nw, 4), np.uint8)
    c, s = math.cos(winkel), math.sin(winkel)
    for y in range(nh):
        for x in range(nw):
            dx, dy = x - nw / 2 + 0.5, y - nh / 2 + 0.5
            rx, ry = dx * c + dy * s, -dx * s + dy * c
            qx, qy = int(math.floor(rx / sx + w / 2)), int(math.floor(ry / sy + h / 2))
            if 0 <= qx < w and 0 <= qy < h and t[qy, qx, 3]:
                out[y, x] = t[qy, qx]
    return out


def seele_bild(j, i, zust):
    x, y, sk, richt, _v = zust
    t = SEELEN[j]
    ph = 2 * math.pi * i / 24 + j * 0.8
    sq = 0.12 * math.sin(ph)                                 # Squash & Stretch beim Schweben
    sx, sy = sk * (1 - sq), sk * (1 + sq)
    winkel = math.radians(12) * math.sin(2 * math.pi * i / 32 + j * 1.3)
    if richt is not None:                                    # im Flug: in Flugrichtung gestreckt
        winkel *= 0.3                                        # im Flug kaum Drehung
        st = 1.0 + 0.6 * (1 - abs(sk - 0.6) / 0.6)
        if abs(richt[1]) > abs(richt[0]):
            sy *= st; sx /= st ** 0.5
        else:
            sx *= st; sy /= st ** 0.5
    if i == 0 and richt is None:
        winkel, sx, sy = 0.0, 1.0, 1.0
    return verformen(t, sx, sy, winkel)


def seele_setzen(f, img, x, y):
    """Halbtransparent per 2×2-Schachbrett (am Sprite verankert), Mitte auf (x, y) in Sprite-Koordinaten."""
    h, w = img.shape[:2]
    ox = int(round(x + PL - w / 2)); oy = int(round(y + PT - h / 2))
    for yy in range(h):
        for xx in range(w):
            if img[yy, xx, 3] and (xx + yy) % 2 == 0:
                X, Y = ox + xx, oy + yy
                if 1 <= X < W - 1 and 1 <= Y < H - 1:
                    f[Y, X] = img[yy, xx]


def frame(i):
    p = spr.copy()
    maul(p, maul_k(i))
    g = glut(i)
    for x, y in AUGEN_KERN:
        if g > 0.9:
            p[y, x] = (*AUGE_GLUT, 255)
        elif g > 0.55:
            p[y, x] = (*AUGE_HELL, 255)
    if i == 0:
        p = spr.copy()
    zust = [seele_zustand(j, i) for j in range(8)]
    f = L.leer(H, W)
    for j, z in enumerate(zust):                             # hinten: hinter der Pyramide
        if z and not z[4]:
            seele_setzen(f, seele_bild(j, i, z), z[0], z[1])
    pyr = L.platz(p, H, W, PL, PT)
    m = pyr[..., 3] > 0
    f[m] = pyr[m]
    lic = licht_ebene(i)
    m = lic[..., 3] > 0
    f[m] = lic[m]
    for j, z in enumerate(zust):                             # vorn bzw. im Flug zum/aus dem Maul: davor
        if z and z[4]:
            seele_setzen(f, seele_bild(j, i, z), z[0], z[1])
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    erlaubt = SEELEN_FARBEN + [LICHT_HELL, LICHT, LICHT_DUNKEL, AUGE_HELL, AUGE_GLUT]
    L.pruefe(frames, quelle=spr, erlaubt=erlaubt, min_rand=1)
    kern = {'x': PL, 'y': PT, 'w': sw, 'h': sh}
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev, face_x=PL + sw / 2, extra={'kern': kern})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=12, scale=2)
