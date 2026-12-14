# -*- coding: utf-8 -*-
"""Idle-Animation für „Salt Ray“ (Creature).

Quelle: src/salt-ray.png (41×27, vom Nutzer geschickt): weißer Salz-Rochen im Flug (Weiß (255,255,255), (230,230,230), Grau (191,191,191),
schwarzer Umriss).

Aufruf:   python3 salt_ray.py [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/salt-ray.png + .json

Was ist was (x/y im Sprite):
* Linker Flügel: lang und waagerecht nach links (x 0–13, y 11–23), Spitze (0, 11–16).
* Rechter Flügel: nach rechts oben gestellt (x ≥ 29, y 1–12), Spitze (34–37, 1).
* Stachelschwanz: schmaler Streifen, der oben links aus dem Körper steigt (x 12–16, y 1–10); an seiner Spitze der Stachel als schwarze
  Linie nach rechts (y 0, x 14–23).
* Mandibeln unten: links (x 17–24, ab y 23), rechts (x 29–34, ab y 20) — dazwischen das dunkle Maul.
* Körper: der Rest.
Die Teile werden getrennt bewegt; jeder Teil behält seinen Umriss (schwarze Pixel an der Grenze zweier Teile gehören beiden); es werden
erst alle Umrisse, dann alle hellen Flächen gezeichnet; offene Kanten bekommen schwarze Umrisspixel.

Ablauf (48 Frames à 70 ms = 3,4 s; Frame 0 = Original):
* Fliegen: der ganze Rochen steigt bei jedem Flügelabschlag etwas und sinkt beim Aufschlag (bis 2 px).
* Flügelschlag (Periode 16 → dreimal je Loop): der linke Flügel schlägt auf und ab (Spaltenversatz, wächst zur Spitze, bis 4 px, Wellenlauf),
  der rechte gleichzeitig nach außen und zurück (Zeilenversatz, wächst zur Spitze, bis 3 px).
* Stachelschwanz schlackert: Zeilenversatz, wächst zur Spitze (bis 2 px), läuft als Welle nach oben (Periode 24), Stachel folgt der Spitze.
* Mandibeln klacken: zweimal je Loop schnappen sie zweimal kurz hintereinander zusammen (Spitze der linken Mandibel bis 3 px, der rechten nur 1 px zur Mitte — weiter wirkt die rechte eingeklemmt) und gehen wieder auf.
Benachbarte Zeilen/Spalten unterscheiden sich höchstens um 1 px (keine Risse).
"""
import math
import sys

import numpy as np

import anim_lib as L

N, MS = 48, 70
SLUG, KARTE = 'salt-ray', 'Salt Ray'
spr = L.lade(SLUG)
sh, sw = spr.shape[:2]
PL, PR, PT, PB = 4, 5, 5, 5
H, W = sh + PT + PB, sw + PL + PR
SCHWARZ = (0, 0, 0)

op = L.deckend(spr)
hell = op & (spr[..., :3].sum(2) > 0)
yy, xx = np.mgrid[0:sh, 0:sw]

TEILE = {
    'schwanz': ((yy <= 10) & (xx <= 16)) | (yy == 0),
    'fl_links': (xx <= 13) & (yy >= 11),
    'fl_rechts': (xx >= 29) & (yy <= 12),
    'md_links': (xx >= 17) & (xx <= 24) & (yy >= 23),
    'md_rechts': (xx >= 29) & (xx <= 34) & (yy >= 20),
}
teil = np.full((sh, sw), 'koerper', dtype=object)
for name, m in TEILE.items():
    teil[m & op] = name
NAMEN = ['koerper'] + list(TEILE)

hell_eb = {n: L.leer(sh, sw) for n in NAMEN}
umr_eb = {n: L.leer(sh, sw) for n in NAMEN}
for y, x in zip(*np.nonzero(op)):
    if hell[y, x]:
        hell_eb[teil[y, x]][y, x] = spr[y, x]
    else:
        ns = {teil[y, x]}
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                X, Y = x + dx, y + dy
                if 0 <= X < sw and 0 <= Y < sh and hell[Y, X]:
                    ns.add(teil[Y, X])
        for n in ns:
            umr_eb[n][y, x] = spr[y, x]


def gefaelle(werte):
    """Ganzzahlige Versätze; benachbarte unterscheiden sich höchstens um 1 (vom Ansatz aus gerechnet: Liste beginnt am Ansatz)."""
    out, prev = [], 0
    for v in werte:
        d = max(prev - 1, min(prev + 1, int(round(v))))
        out.append(d); prev = d
    return out


def welle(i, per, lag):
    """Sinus mit Nachlauf `lag`, so verschoben, dass Frame 0 genau 0 ergibt (Frame 0 = Original, nahtlos); Betrag ≤ 1."""
    return (math.sin(L.sinus(i, per, -lag)) - math.sin(-lag)) / (1 + abs(math.sin(lag)))


def verformen(a, name, i):
    """a: Ebene auf der Leinwand. Gibt die verformte Ebene zurück (Spalten- bzw. Zeilenversatz je Teil)."""
    out = L.leer(H, W)
    ys, xs = np.nonzero(a[..., 3])
    if not len(ys):
        return out
    dx = {}; dy = {}
    if name == 'fl_links':                                      # Spalten links vom Ansatz x 14 wandern senkrecht
        piv = 14 + PL
        cols = list(range(piv - 1, int(xs.min()) - 1, -1))
        roh = [4.0 * ((piv - x) / (piv - xs.min())) ** 1.3 * welle(i, 16, 0.08 * (piv - x)) for x in cols]
        dy = dict(zip(cols, gefaelle(roh)))
    elif name == 'fl_rechts':                                   # Zeilen über dem Ansatz y 12 wandern waagerecht
        piv = 12 + PT
        rows = list(range(piv, int(ys.min()) - 1, -1))
        roh = [3.0 * ((piv - y) / (piv - ys.min())) ** 1.3 * welle(i, 16, 0.08 * (piv - y)) for y in rows]
        dx = dict(zip(rows, gefaelle(roh)))
    elif name == 'schwanz':                                     # Schwanz schlackert, Welle läuft nach oben
        piv = 10 + PT
        rows = list(range(piv, int(ys.min()) - 1, -1))
        roh = [2.2 * ((piv - y) / (piv - ys.min())) ** 1.2 * welle(i, 24, 0.35 * (piv - y)) for y in rows]
        dx = dict(zip(rows, gefaelle(roh)))
        dx[PT] = dx.get(PT + 1, 0)                              # Stachel (Zeile 0) folgt der Spitze
    elif name in ('md_links', 'md_rechts'):
        k = klacken(i)
        if name == 'md_rechts':                                 # rechte Mandibel schließt nur halb so weit (sonst wirkt sie eingeklemmt)
            k //= 2
        piv = (23 if name == 'md_links' else 20) + PT
        rows = list(range(piv, int(ys.max()) + 1))
        s = 1 if name == 'md_links' else -1
        roh = [s * k * (y - piv + 1) / (ys.max() - piv + 1) for y in rows]
        dx = dict(zip(rows, gefaelle([abs(v) for v in roh])))
        dx = {y: s * v for y, v in dx.items()}
    for y, x in zip(ys, xs):
        nx = x + dx.get(y, 0)
        ny = y + dy.get(x, 0)
        out[ny, nx] = a[y, x]
    return out


KLACK = {10: 1, 11: 3, 12: 1, 13: 0, 14: 1, 15: 3, 16: 1, 34: 1, 35: 3, 36: 1, 37: 0, 38: 1, 39: 3, 40: 1}


def klacken(i):
    return KLACK.get(i % N, 0)


def flug(i):
    """Körperhub: beim Abschlag (Flügel gehen nach unten) steigt der Rochen, beim Aufschlag sinkt er (hinkt etwas nach)."""
    return -int(round(1.6 * welle(i, 16, 0.9)))


def umriss(f):
    out = f.copy()
    m = f[..., 3] > 0
    for y, x in zip(*np.nonzero(m & (f[..., :3].sum(2) > 0))):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            X, Y = x + dx, y + dy
            if 0 <= X < W and 0 <= Y < H and not m[Y, X] and not out[Y, X, 3]:
                out[Y, X] = (*SCHWARZ, 255)
    return out


def frame(i):
    f = L.leer(H, W)
    for eb in (umr_eb, hell_eb):
        for n in NAMEN:
            a = L.platz(eb[n], H, W, PL, PT)
            L.einsetzen(f, verformen(a, n, i) if i else a, 0, 0)
    if i == 0:
        return f
    return L.versetze(umriss(f), 0, flug(i))


if __name__ == '__main__':
    ruhe = L.platz(spr, H, W, PL, PT)
    frames = [frame(i) for i in range(N)]
    assert (frames[0] == ruhe).all(), 'Frame 0 ist nicht das Original'
    print('Flug:', [flug(i) for i in range(N)])
    L.pruefe(frames, quelle=spr)
    prev = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    L.speichern(SLUG, KARTE, frames, MS, prev)
    if prev:
        L.streifen(prev + '/' + SLUG + '-strip.png', frames, spalten=8, scale=6)
