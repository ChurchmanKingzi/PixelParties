# -*- coding: utf-8 -*-
"""Idle-Animation für „Salt Grappler“ (Creature).

Quelle: src/salt-grappler.png (49×88, vom Nutzer geschickt): von der riesigen Kreatur sieht man nur EINE Skeletthand, die an Elle/Speiche
von oben herabhängt; weiße Knochen (255/230/204/166 grau) mit schwarzem Umriss.

Aufruf:   python3 salt_grappler.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/salt-grappler.png + .json

Was ist was: Jeder Knochen ist eine helle, schwarz umrandete Fläche (4-verbunden). Unterarm oben (y 0–30), Handwurzel (y 30–47),
Mittelhandknochen (bleiben als Handfläche fest), darunter die Fingerglieder, die sich bewegen:
* Daumen (links, schräg nach links unten): Glieder ab y 48 — (2–8, 48–55), (1–3, 56–65).
* Zeigefinger: (18–21, 61–70), (16–23, 72–84).
* Mittelfinger: (25–34, 58–69), (30–35, 70–79), (29–33, 80–86).
* Ringfinger: (30–39, 54–62), (38–42, 62–70), (40–43, 72–80).
* Kleiner Finger: (35–44, 50–57), (44–46, 57–60), (46–47, 62–68).
Der schwarze Umriss gehört zu dem Knochen, an dem er liegt; Umriss zwischen Finger und Handfläche bleibt bei der Handfläche.

Ablauf (64 Frames à 90 ms = 5,8 s; Frame 0 = Original). Jeder Finger bewegt sich unabhängig:
* Pendeln: die Fingerglieder schwingen seitlich, der Ausschlag wächst vom Knöchel zur Spitze (bis 2 px; Zeilenversatz, benachbarte
  Zeilen höchstens 1 px Unterschied) — jeder Finger mit eigener Phase und eigener Geschwindigkeit.
* Krümmen: jeder Finger zieht sich einmal je Loop zu seiner eigenen Zeit etwas an (die Spitze hebt sich 1–2 px: Zeilen direkt unter
  dem Knöchel entfallen) und streckt sich wieder.
* Wippen auf der Stelle (Squash & Stretch, zweimal je Loop): Fingerspitzen und Mittelhand bleiben am Boden; Unterarm und Handwurzel
  ducken sich (bis 2 Zeilen weniger), strecken sich hoch (bis 4 Zeilen mehr) und federn zurück. Eingefügt/entfernt wird nur an ruhigen
  Zeilen (Unterarmschaft y 8/13/18, Handwurzelband y 31), eingefügte Zeilen texturiert (anim_textur).
Offene Kanten an verschobenen Fingern bekommen schwarze Umrisspixel.
"""
import math
import sys
from collections import deque

import numpy as np

import anim_lib as L
import anim_textur as TX

N, MS = 64, 90
SLUG, KARTE = 'salt-grappler', 'Salt Grappler'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 3, 3, 6, 3
H, W = sh + PT + PB, sw + PL + PR
SCHWARZ = (0, 0, 0)

op = L.deckend(spr)
hell = op & (spr[..., :3].sum(2) > 0)
schwarz = op & ~hell

# Knochen = 4-verbundene helle Flächen
lab = -np.ones((sh, sw), int)
knochen = []
for y in range(sh):
    for x in range(sw):
        if hell[y, x] and lab[y, x] < 0:
            q = deque([(x, y)]); lab[y, x] = len(knochen); pts = []
            while q:
                px, py = q.popleft(); pts.append((px, py))
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = px + dx, py + dy
                    if 0 <= X < sw and 0 <= Y < sh and hell[Y, X] and lab[Y, X] < 0:
                        lab[Y, X] = len(knochen); q.append((X, Y))
            knochen.append(pts)


def knochen_bei(x, y):
    k = lab[y, x]
    assert k >= 0, (x, y)
    return k


# Finger: (Name, ein Pixel je Glied, Knöchelzeile, Pendel-Amplitude, Pendel-Periode, Pendel-Phase, Krümmung (Start, Hub))
FINGER = [
    ('Daumen', [(5, 50), (2, 60)], 48, 1.6, N, 0.0, (40, 1)),
    ('Zeige', [(19, 65), (20, 78)], 60, 1.6, N, 2.2, (8, 2)),
    ('Mittel', [(30, 63), (32, 75), (31, 83)], 57, 2.0, N / 2, 0.9, (24, 2)),
    ('Ring', [(34, 58), (40, 66), (41, 76)], 53, 1.8, N, 4.0, (50, 1)),
    ('Klein', [(40, 54), (45, 58), (46, 65)], 50, 1.4, N / 2, 3.1, (16, 1)),
]
finger_von = {}
for fi, (_, glieder, *_r) in enumerate(FINGER):
    for x, y in glieder:
        finger_von[knochen_bei(x, y)] = fi

# Umrisspixel zuordnen: liegt er an einem festen Knochen (Handfläche), bleibt er dort; sonst beim angrenzenden Finger
besitzer = -np.ones((sh, sw), int)                       # -1 fest, sonst Fingernummer
for k, pts in enumerate(knochen):
    for x, y in pts:
        besitzer[y, x] = finger_von.get(k, -1)
for y, x in zip(*np.nonzero(schwarz)):
    nb = set()
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            X, Y = x + dx, y + dy
            if 0 <= X < sw and 0 <= Y < sh and hell[Y, X]:
                nb.add(finger_von.get(lab[Y, X], -1))
    if -1 in nb or not nb:
        besitzer[y, x] = -1
    else:
        besitzer[y, x] = min(nb)
fest, _ = L.trenne(spr, besitzer < 0)
fest[~op] = 0
finger_ebenen = [L.trenne(spr, (besitzer == fi) & op)[0] for fi in range(len(FINGER))]
assert sum(int((e[..., 3] > 0).sum()) for e in finger_ebenen) + int((fest[..., 3] > 0).sum()) == int(op.sum())

KRUMM = [0, 1, 1, 2, 2, 2, 2, 2, 1, 1]                  # Verlauf des Krümmens (× Hub / 2)


def kruemmung(fi, i):
    start, hub = FINGER[fi][6]
    t = (i - start) % N
    if t >= len(KRUMM):
        return 0
    return int(round(KRUMM[t] * hub / 2))


def finger_pose(fi, i):
    name, _, y0, amp, per, ph, _k = FINGER[fi]
    a = L.platz(finger_ebenen[fi], H, W, PL, PT)
    ys = np.nonzero(a[..., 3].any(axis=1))[0]
    yk, ye = y0 + PT, int(ys.max())
    c = kruemmung(fi, i)
    if c:
        a = L.heben_unten(a, yk + 1 + c, c)
        ye -= c
    out = L.leer(H, W)
    prev = 0
    for y in range(H):
        xs = np.nonzero(a[y, :, 3])[0]
        if y <= yk:
            d = 0
        else:
            f = min(1.0, (y - yk) / max(1, ye - yk))
            # Frame 0 = Ruhelage: Ausschlag relativ zur Startphase (nahtlos, |Ausschlag| ≤ amp)
            sw_ = (math.sin(L.sinus(i, per, ph)) - math.sin(ph)) / (1 + abs(math.sin(ph)))
            d = int(round(amp * f ** 1.2 * sw_))
            d = max(prev - 1, min(prev + 1, d))
        prev = d
        for x in xs:
            out[y, x + d] = a[y, x]
    return out


def umriss(f):
    """Helle Pixel, die mit einer 4er-Kante am freien Hintergrund liegen, bekommen dort einen schwarzen Umrisspixel."""
    out = f.copy()
    m = f[..., 3] > 0
    for y, x in zip(*np.nonzero(m & (f[..., :3].sum(2) > 0))):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            X, Y = x + dx, y + dy
            if 0 <= X < W and 0 <= Y < H and not m[Y, X] and not out[Y, X, 3]:
                out[Y, X] = (*SCHWARZ, 255)
    return out


# Squash & Stretch von Unterarm und Handwurzel: Zeilen werden NUR oberhalb der Mittelhand eingefügt/entfernt (Fingerspitzen und
# Mittelhand bleiben am Boden stehen). Eingefügt/entfernt wird an ruhigen Zeilen: Unterarmschaft (gleichförmige Knochenzeilen) und das
# waagerechte Handwurzelband; die Reihenfolge verteilt den Hub über Arm und Handwurzel.
STRECK_ZEILEN = [31, 18, 8, 13]                         # Sprite-Zeilen, in dieser Reihenfolge benutzt
# Wippen auf der Stelle (Periode 32 = zweimal je Loop): ducken (Squash) → hochstrecken (Stretch) → zurückfedern
WIPPEN = [0, 0, -1, -1, -2, -2, -2, -1, 0, 1, 2, 3, 3, 4, 4, 4, 3, 3, 2, 1, 0, 0, -1, -1, -1, 0, 0, 1, 1, 0, 0, 0]


def wippen(i):
    return WIPPEN[i % len(WIPPEN)]


def squash_stretch(f, n):
    """n > 0: n Zeilen einfügen (Arm/Handwurzel länger, oben wandert hoch); n < 0: |n| Zeilen entfernen (gestaucht)."""
    zeilen = sorted(STRECK_ZEILEN[:abs(n)], reverse=True)   # von unten nach oben, damit die Zeilennummern oben gültig bleiben
    for z in zeilen:
        f = TX.streck_zeile(f, z + PT, 1) if n > 0 else L.streck_zeile(f, z + PT, -1)
    return f


def frame(i):
    f = L.platz(fest, H, W, PL, PT)
    if i == 0:
        for e in finger_ebenen:
            L.einsetzen(f, e, PL, PT)
        return f
    for fi in range(len(FINGER)):
        L.einsetzen(f, finger_pose(fi, i), 0, 0)
    return squash_stretch(umriss(f), wippen(i))


if __name__ == '__main__':
    ruhe = L.platz(spr, H, W, PL, PT)
    assert (umriss(ruhe) == ruhe).all(), 'Original hat offene Kanten'
    frames = [frame(i) for i in range(N)]
    assert (frames[0] == ruhe).all(), 'Frame 0 ist nicht das Original'
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev)
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=16, scale=4)
