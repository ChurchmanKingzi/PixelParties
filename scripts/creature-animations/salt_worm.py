# -*- coding: utf-8 -*-
"""Idle-Animation für „Salt Worm“ (Creature).

Quelle: src/salt-worm.png (96×83, vom Nutzer geschickt): riesiger salzweißer Wurm, der rechts unten aus dem Boden ragt und sich in einem
Bogen nach links oben wölbt; vorn (links) das runde Zahnmaul, auf dem Körper vier rote Rautenaugen.

Aufruf:   python3 salt_worm.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/salt-worm.png + .json

Was ist was (x/y im Sprite):
* Maul (x 1–18, y 13–27, Mitte (9,5 | 20)): dunkler Ring (38,38,38)/(26,26,26), weiße Zähne (255,255,255) als kurze Speichen, schwarzer Schlund.
* Augen (Rauten mit schwarzem Umriss, rot (187,0,0)/(232,80,80)/(54,0,0), schwarze Pupille):
  A1 (19–40, 4–14) und A2 (42–63, 14–24) liegen quer, A3 (62–73, 28–49) und A4 (71–82, 56–77) stehen hochkant.
* Körper: hellgraue Salzkruste (176…219 grau) mit dunklem Rand; der Fuß unten (ab y ≈ 70) steckt im Boden.

Ablauf (64 Frames à 90 ms = 5,8 s; Frame 0 = Original):
* Körper bewegt sich langsam und schwer (eine einzige Welle je Loop, 5,8 s): der vordere, waagerechte Teil (Spalten links von x 42) hebt und senkt sich, je weiter vorn desto mehr (Maul bis 3 px,
  L.spalten_welle mit Wellenlauf); der aufrechte Rumpf wiegt sich seitlich (Zeilenversatz, am Boden 0, oben bis 2 px, benachbarte
  Zeilen höchstens 1 px Unterschied), der obere Bogen schwingt dabei als Ganzes mit.
* Maul geht zu und auf (unabhängig von den Augen): es schließt sich von allen vier Seiten — die vier Maulviertel (diagonal getrennt)
  rücken wie vier Kiefer bis 3 px zur Mitte, die Zähne greifen ineinander; frei werdende Stellen am Rand füllt die dunkle Lippe.
  Danach öffnet es sich wieder.
* Augen schließen sich unabhängig voneinander: die Lider (Hautfarbe der Umgebung) schieben sich quer zur Längsachse der Raute zu,
  ihre Kante ist eine dunkle Linie; geschlossen bleibt ein 1-px-Schlitz in der Längsachse, der Rautenumriss bleibt stehen.
"""
import math
import sys

import numpy as np

import anim_lib as L

N, MS = 64, 90
SLUG, KARTE = 'salt-worm', 'Salt Worm'
spr = L.lade(SLUG)
spr[spr[..., 3] > 0, 3] = 255                        # ein Pixel (14,27) hat Alpha 127 → voll deckend (nur 0/255)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 4, 4, 5, 2
H, W = sh + PT + PB, sw + PL + PR
SCHWARZ = (0, 0, 0)


def farbe(x, y):
    return tuple(int(v) for v in spr[y, x, :3])


op = L.deckend(spr)
yy, xx = np.mgrid[0:sh, 0:sw]

# --- Augen -----------------------------------------------------------------------------------------------------------
AUGEN_FARBEN = [(0, 0, 0), (187, 0, 0), (232, 80, 80), (54, 0, 0)]
AUGEN_BOX = {'A1': (19, 40, 4, 14), 'A2': (42, 63, 14, 24), 'A3': (62, 73, 28, 49), 'A4': (71, 82, 56, 77)}
rot = L.farbmaske(spr, AUGEN_FARBEN)


class Auge:
    def __init__(self, box):
        x0, x1, y0, y1 = box
        m = rot & (xx >= x0) & (xx <= x1) & (yy >= y0) & (yy <= y1)
        self.m = m
        ys, xs = np.nonzero(m)
        self.c = np.array([xs.mean(), ys.mean()])
        p = np.stack([xs, ys], 1) - self.c
        _, _, vt = np.linalg.svd(p, full_matrices=False)
        self.ax = vt[0]                                 # Längsachse
        self.nx = np.array([-self.ax[1], self.ax[0]])   # quer dazu
        self.t = {(x, y): float(np.dot((x, y) - self.c, self.ax)) for x, y in zip(xs, ys)}
        self.d = {(x, y): float(np.dot((x, y) - self.c, self.nx)) for x, y in zip(xs, ys)}
        hw = {}
        for k, t in self.t.items():
            hw[round(t)] = max(hw.get(round(t), 0.0), abs(self.d[k]))
        self.hw = hw
        rand = m & ~(np.pad(m, 1)[:-2, 1:-1] & np.pad(m, 1)[2:, 1:-1] & np.pad(m, 1)[1:-1, :-2] & np.pad(m, 1)[1:-1, 2:])
        self.rand = rand                                # Rautenumriss bleibt stehen
        self.lid = {}
        for x, y in zip(xs, ys):                        # Lidfarbe: Haut außerhalb der Raute, quer zur Achse
            s = 1 if self.d[(x, y)] >= 0 else -1
            for k in range(1, 30):
                px = int(round(x + s * k * self.nx[0])); py = int(round(y + s * k * self.nx[1]))
                if 0 <= px < sw and 0 <= py < sh and op[py, px] and not m[py, px]:
                    self.lid[(x, y)] = farbe(px, py)
                    break
            else:
                raise AssertionError('keine Haut neben dem Auge')

    def schliessen(self, a, c):
        """c = 0 offen … 1 zu."""
        if c <= 0:
            return
        bedeckt = {}
        for k in self.t:
            x, y = k
            if self.rand[y, x]:
                continue
            hw = self.hw[round(self.t[k])]
            bedeckt[k] = abs(self.d[k]) > (1 - c) * hw + 0.5 or (c >= 1 and abs(self.d[k]) > 0.5)
        for (x, y), b in bedeckt.items():
            if c >= 1 and not b:
                a[y, x] = (*SCHWARZ, 255)               # Schlitz
            elif b:
                kante = any(not bedeckt.get((x + dx, y + dy), True) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                a[y, x] = (*(SCHWARZ if kante else self.lid[(x, y)]), 255)


AUGEN = {k: Auge(b) for k, b in AUGEN_BOX.items()}
LID = [0.5, 1, 1, 1, 0.5]                              # Zuklappen in 5 Frames (Lid halb, zu, zu, zu, halb)
BLINZELN = {'A1': [8, 40], 'A2': [22], 'A3': [32, 55], 'A4': [14, 47]}


def lid(name, i):
    for s in BLINZELN[name]:
        t = (i - s) % N
        if t < len(LID):
            return LID[t]
    return 0.0


# --- Maul ------------------------------------------------------------------------------------------------------------
MAUL_FARBEN = [(38, 38, 38), (26, 26, 26), (10, 10, 10), (255, 255, 255), (0, 0, 0)]
MC = (9.5, 20.0)
maul = L.farbmaske(spr, MAUL_FARBEN) & (xx <= 18) & (yy >= 13) & (yy <= 27)
MR = max(math.hypot(x - MC[0], y - MC[1]) for y, x in zip(*np.nonzero(maul))) + 0.5


LIPPE = (38, 38, 38)


def sektor(x, y):
    """Viertel des Mauls (diagonal getrennt): Richtung, in die dieses Viertel beim Schließen rückt."""
    dx, dy = x - MC[0], y - MC[1]
    if abs(dy) >= abs(dx):
        return (0, 1) if dy < 0 else (0, -1)
    return (1, 0) if dx < 0 else (-1, 0)


def maul_zu(a, k):
    """k = 0 offen; k px: alle vier Maulviertel (oben, unten, links, rechts) rücken k px zur Mitte, die Zähne greifen ineinander
    (Nähte entlang der Diagonalen). Was am Rand frei wird, füllt die dunkle Lippe (38,38,38); was über die Naht ins Nachbarviertel
    geschoben würde, verschwindet dahinter."""
    if k <= 0:
        return
    src = a.copy()
    for y, x in zip(*np.nonzero(maul)):
        r = sektor(x, y)
        sx, sy = x - k * r[0], y - k * r[1]
        if 0 <= sx < sw and 0 <= sy < sh and maul[sy, sx] and sektor(sx, sy) == r:
            a[y, x] = src[sy, sx]
        else:
            a[y, x] = (*LIPPE, 255)


def maul_g(i):
    """Maul schließt sich langsam (ab Frame 30), bleibt kurz zu und geht wieder auf (bis Frame 48)."""
    t = (i - 30) % N
    kurve = [1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 2, 1, 1]
    return kurve[t] if t < len(kurve) else 0


# --- Körper ----------------------------------------------------------------------------------------------------------
ARM_X = 42                                            # links davon: vorderer, waagerechter Teil
Y_BOGEN, Y_BODEN = 28, 76


def rumpf_dx(i, y):
    if y >= Y_BODEN:
        return 0.0
    yb = max(y, Y_BOGEN)
    f = (Y_BODEN - yb) / (Y_BODEN - Y_BOGEN)
    return 2.2 * f ** 1.4 * math.sin(L.sinus(i, N, -0.06 * (Y_BODEN - yb)))


def frame(i):
    a = spr.copy()
    for k, au in AUGEN.items():
        au.schliessen(a, lid(k, i))
    maul_zu(a, maul_g(i))
    f = L.platz(a, H, W, PL, PT)
    if i:
        arm = f.copy(); arm[:, PL + ARM_X:] = 0
        rest = f.copy(); rest[:, :PL + ARM_X] = 0
        arm = L.spalten_welle(arm, PL + ARM_X, 3.0, L.sinus(i, N, 0.8), potenz=1.3, nur_rechts=False, lauf=1.0)
        f = L.zusammen(H, W, [(rest, 0, 0), (arm, 0, 0)])
        g = L.leer(H, W)
        prev = None
        for y in range(H - 1, -1, -1):                  # von unten nach oben, Gefälle ≤ 1 px
            d = int(round(rumpf_dx(i, y - PT)))
            if prev is not None:
                d = max(prev - 1, min(prev + 1, d))
            prev = d
            xs = np.nonzero(f[y, :, 3])[0]
            for x in xs:
                g[y, x + d] = f[y, x]
        f = g
    return f


if __name__ == '__main__':
    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), 'Frame 0 ist nicht das Original'
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    # Platzierung im Spiel: Mitte des Körpers unten am Boden (Zeilen 70–78, x 47–95 → Mitte 71,5), nicht die Bildmitte —
    # sonst steht der Wurm zu weit rechts. anchorX gewinnt im Client vor faceX.
    ys = range(70, 79)
    fuss = [np.nonzero(spr[y, :, 3])[0] for y in ys]
    mitte = (min(int(f.min()) for f in fuss) + max(int(f.max()) for f in fuss) + 1) / 2 + PL
    L.speichern(SLUG, KARTE, frames, MS, prev, face_x=mitte, extra={'anchorX': mitte})
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=8, scale=3)
