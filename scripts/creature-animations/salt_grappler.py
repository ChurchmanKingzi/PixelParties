# -*- coding: utf-8 -*-
"""Idle-Animation für „Salt Grappler“ (Creature).

Quelle: src/salt-grappler.png (49×88, vom Nutzer geschickt): von der riesigen Kreatur sieht man nur EINE Skeletthand, die auf ihren
Fingerspitzen am Boden steht und oben in Elle/Speiche übergeht; weiße Knochen (255/230/204/166 grau) mit schwarzem Umriss.

Aufruf:   python3 salt_grappler.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/salt-grappler.png + .json

Was ist was: Jeder Knochen ist eine helle, schwarz umrandete Fläche (4-verbunden). Unterarm oben (y 0–30), Handwurzel (y 30–47),
Mittelhandknochen und Grundglieder, dann je Finger:
* Daumen: Feder (2–8, 48–55), Spitze (1–3, 56–65).
* Zeigefinger: Feder (18–21, 61–70), Spitze (16–23, 72–84).
* Mittelfinger: Feder (30–35, 70–79), Spitze (29–33, 80–86).
* Ringfinger: Feder (38–42, 62–70), Spitze (40–43, 72–80).
* Kleiner Finger: Feder (35–44, 50–57) + (44–46, 57–60), Spitze (46–47, 62–68).
„Feder“ = die mittleren Fingerglieder: sie verbinden die feste Spitze mit der wippenden Hand und werden gestaucht/gedehnt.

Ablauf (64 Frames à 90 ms = 5,8 s; Frame 0 = Original):
* Wippen auf der Stelle wie eine Kreatur (Squash & Stretch, zweimal je Loop): die Fingerspitzen bleiben am Boden. Alles ab den mittleren
  Fingergliedern aufwärts — Grundglieder, Mittelhand, Handwurzel, Arm — duckt sich (bis 2 px tiefer), schnellt hoch (bis 2 px höher)
  und federt zurück; die mittleren Fingerglieder werden dabei zeilenweise gestaucht bzw. gedehnt (Nächster Nachbar, nur ganze Zeilen).
  Zusätzlich staucht/streckt sich der Arm selbst (bis 2 Zeilen, nur an ruhigen Zeilen: Unterarmschaft y 18, Handwurzelband y 30;
  eingefügte Zeilen texturiert), so dass oben der volle Hub von bis zu 4 px ankommt.
* Die Finger bewegen sich zusätzlich unabhängig: jede Fingerspitze tippt einmal je Loop zu ihrer eigenen Zeit (hebt sich 1–2 px und setzt
  wieder auf), die Feder des Fingers folgt.
Jeder Knochen behält seinen Umriss (die Umrisspixel gehören allen anliegenden Knochen); erst werden alle Umrisse, dann alle hellen
Flächen gezeichnet. Offene Kanten bekommen schwarze Umrisspixel.
"""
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


def kn(x, y):
    k = lab[y, x]
    assert k >= 0, (x, y)
    return k


# Finger: (Name, Feder-Knochen, Spitzen-Knochen, Tippen (Start-Frame, Hub))
FINGER = [
    ('Daumen', [(5, 50)], (2, 60), (40, 1)),
    ('Zeige', [(19, 65)], (20, 78), (8, 2)),
    ('Mittel', [(32, 75)], (31, 83), (26, 2)),
    ('Ring', [(40, 66)], (41, 76), (50, 1)),
    ('Klein', [(40, 54), (45, 58)], (46, 65), (16, 1)),
]
# Gruppe je Knochen: ('o',) oben (wippt starr), ('f', fi) Feder, ('s', fi) Spitze
gruppe = {}
for fi, (_, feder_kn, spitze, _t) in enumerate(FINGER):
    for x, y in feder_kn:
        gruppe[kn(x, y)] = ('f', fi)
    gruppe[kn(*spitze)] = ('s', fi)
GRUPPEN = [('o',)] + [(t, fi) for fi in range(len(FINGER)) for t in ('f', 's')]
for k in range(len(knochen)):
    gruppe.setdefault(k, ('o',))

# Ebenen je Gruppe: helle Pixel der Knochen + alle anliegenden Umrisspixel (8er-Nachbarschaft)
hell_eb = {g: L.leer(sh, sw) for g in GRUPPEN}
umr_eb = {g: L.leer(sh, sw) for g in GRUPPEN}
for k, pts in enumerate(knochen):
    g = gruppe[k]
    for x, y in pts:
        hell_eb[g][y, x] = spr[y, x]
for y, x in zip(*np.nonzero(schwarz)):
    gs = set()
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            X, Y = x + dx, y + dy
            if 0 <= X < sw and 0 <= Y < sh and hell[Y, X]:
                gs.add(gruppe[lab[Y, X]])
    if not gs:                                            # einzelner Umrisspixel ohne Knochen daneben: zum nächsten Knochen
        ys, xs = np.nonzero(hell)
        j = int(np.argmin((xs - x) ** 2 + (ys - y) ** 2))
        gs = {gruppe[lab[ys[j], xs[j]]]}
    for g in gs:
        umr_eb[g][y, x] = spr[y, x]

# --- Bewegung --------------------------------------------------------------------------------------------------------
# Wippen (Periode 32): ducken → hochschnellen → zurückfedern. Erster Wert: Hub der Hand (px, + = hoch), zweiter: Armstreckung (Zeilen)
WIPPEN = [(0, 0), (0, 0), (-1, 0), (-1, -1), (-2, -1), (-2, -1), (-2, -1), (-1, -1), (0, 0), (1, 0), (1, 1), (2, 1), (2, 2),
          (2, 2), (2, 2), (2, 1), (1, 1), (1, 0), (0, 0), (0, 0), (-1, 0), (-1, 0), (-1, 0), (0, 0), (0, 0), (0, 0), (1, 0),
          (1, 0), (0, 0), (0, 0), (0, 0), (0, 0)]
STRECK_ZEILEN = [30, 18]                                  # Sprite-Zeilen für die Armstreckung (ruhige Zeilen)
TIPP = [1, 2, 2, 2, 1]                                    # Verlauf des Tippens (× Hub / 2)


def tippen(fi, i):
    start, hub = FINGER[fi][3]
    t = (i - start) % N
    return int(round(TIPP[t] * hub / 2)) if t < len(TIPP) else 0


def arm_streck(a, n):
    for z in sorted(STRECK_ZEILEN[:abs(n)], reverse=True):
        a = TX.streck_zeile(a, z + PT, 1) if n > 0 else L.streck_zeile(a, z + PT, -1)
    return a


def feder(a, oben, unten):
    """Ebene zeilenweise umbilden: ihre oberste Zeile wandert um `oben`, ihre unterste um `unten` px nach oben, dazwischen linear
    (Rückwärtsabbildung, Nächster Nachbar — Zeilen werden doppelt gezeigt oder ausgelassen, nie gemischt)."""
    ys = np.nonzero(a[..., 3].any(axis=1))[0]
    if not len(ys) or (oben == 0 and unten == 0):
        return a.copy()
    y0, y1 = int(ys.min()), int(ys.max())
    n0, n1 = y0 - oben, y1 - unten                        # neue Lage der Enden
    out = L.leer(*a.shape[:2])
    for yo in range(n0, n1 + 1):
        y = y0 + int(round((yo - n0) * (y1 - y0) / max(1, n1 - n0)))
        out[yo] = a[y]
    return out


def umriss(f):
    out = f.copy()
    m = f[..., 3] > 0
    for y, x in zip(*np.nonzero(m & (f[..., :3].sum(2) > 0))):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            X, Y = x + dx, y + dy
            if 0 <= X < W and 0 <= Y < H and not m[Y, X] and not out[Y, X, 3]:
                out[Y, X] = (*SCHWARZ, 255)
    return out


def ebene(g, art, i):
    a = L.platz((hell_eb if art == 'hell' else umr_eb)[g], H, W, PL, PT)
    hub, arm = WIPPEN[i % len(WIPPEN)]
    if g == ('o',):
        return L.versetze(arm_streck(a, arm), 0, -hub)
    t, fi = g
    tip = tippen(fi, i)
    if t == 's':
        return L.versetze(a, 0, -tip)
    return feder(a, hub, tip)


def frame(i):
    f = L.leer(H, W)
    for art in ('umriss', 'hell'):
        for g in GRUPPEN:
            L.einsetzen(f, ebene(g, art, i), 0, 0)
    return f if i == 0 else umriss(f)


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
