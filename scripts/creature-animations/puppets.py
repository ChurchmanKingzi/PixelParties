# -*- coding: utf-8 -*-
"""Idle-Animationen der sechs Puppets (Tokens): Clever Puppet Saras, Creative Puppet Brammi, Destructive Puppet Shishi,
Loving Puppet Pavi, Lucky Puppet Laki, Preserving Puppet Vinny — Marionetten an ihren Fäden.

Quelle: src/<slug>.png, aus den Kartenbildern ausgeschnitten von puppets_extract.py (dort steht das Verfahren); die Fäden behalten
ihr Dither-Muster (hell/dunkel im Zeilenwechsel). puppets_extract.ausschneiden() liefert Lage, Farben und Phase jedes Fadens.

Aufruf:   python3 puppets.py [slug …] [--preview <ordner>]
Ausgabe:  ../../data/creature-animations/<slug>.png + .json

Ablauf (48 Frames à 80 ms = 3,8 s; Frame 0 = Original) — wie an Marionettenfäden geführt:
* Körper: die Puppe sackt zweimal je Loop 1 px in ihre Fäden und wird wieder hochgezogen.
* Glieder: einzelne Teile (Hände, Arme, Köpfe, Beine; je Puppe in GLIEDER) werden über IHREN Faden 1–2 px hochgezogen und
  sinken zurück; das Glied wird dabei auf jeder Stufe gezeichnet (es streckt sich, statt abzureißen).
* Fäden: oben fest (Zeile 0 = oberer Rand), unten am Haltepunkt ihres Teils — sie werden kürzer oder länger, ihr Dither-Muster
  bleibt ortsfest. Fäden liegen hinter der Figur; wo sie im Original über der Figur liegen, ist das eingemischte Kunstpixel Teil
  der Figur und bewegt sich mit ihr.
"""
import math
import sys

import numpy as np

import anim_lib as L
import puppets_extract as PE

N, MS = 48, 80
PL, PR, PT, PB = 3, 3, 2, 3

KARTEN = {
    'clever-puppet-saras': 'Clever Puppet Saras',
    'creative-puppet-brammi': 'Creative Puppet Brammi',
    'destructive-puppet-shishi': 'Destructive Puppet Shishi',
    'loving-puppet-pavi': 'Loving Puppet Pavi',
    'lucky-puppet-laki': 'Lucky Puppet Laki',
    'preserving-puppet-vinny': 'Preserving Puppet Vinny',
}

# Glieder je Puppe: Rechtecke in KARTEN-Koordinaten (x0, y0, x1, y1), die Fäden (Kartenspalte), an denen das Glied hängt, und
# Züge (Start-Frame, Höhe in px, Dauer in Frames). Ein Pixel gehört zum ersten Glied, dessen Rechteck es trifft; der Rest ist Körper.
GLIEDER = {
    'clever-puppet-saras': [
        dict(rechtecke=[(44, 13, 50, 21)], faeden=[49], zuege=[(4, 2, 8), (28, 2, 8)]),        # erhobene Hand am Lautenhals
        dict(rechtecke=[(24, 29, 35, 38)], faeden=[32], zuege=[(16, 1, 6), (40, 1, 6)]),       # Laute unten links
    ],
    'creative-puppet-brammi': [
        dict(rechtecke=[(36, 21, 41, 28)], faeden=[39], zuege=[(6, 2, 8), (30, 2, 8)]),        # ausgestreckter Arm
        dict(rechtecke=[(14, 8, 21, 20)], faeden=[18, 20], zuege=[(2, 1, 6), (26, 1, 6)]),     # linker Kopf
        dict(rechtecke=[(22, 8, 29, 20)], faeden=[27], zuege=[(10, 1, 6), (34, 1, 6)]),        # mittlerer Kopf
        dict(rechtecke=[(30, 8, 38, 20)], faeden=[31, 35], zuege=[(18, 1, 6), (42, 1, 6)]),    # rechter Kopf
    ],
    'destructive-puppet-shishi': [
        dict(rechtecke=[(19, 19, 30, 33)], faeden=[24, 29], zuege=[(4, 2, 8), (28, 1, 6)]),    # linker Arm
        dict(rechtecke=[(44, 19, 53, 33)], faeden=[45, 48], zuege=[(16, 2, 8), (40, 1, 6)]),   # rechter Arm
        dict(rechtecke=[(31, 9, 43, 25)], faeden=[32, 38], zuege=[(10, 1, 4), (34, 1, 4)]),    # Kopf
    ],
    'loving-puppet-pavi': [
        dict(rechtecke=[(11, 8, 30, 23)], faeden=[17, 30], zuege=[(2, 2, 8), (26, 2, 8)]),     # erhobener Arm mit Blume
        dict(rechtecke=[(43, 8, 48, 31)], faeden=[46], zuege=[(14, 1, 6), (38, 1, 6)]),        # rechte Hand mit Gabel
        dict(rechtecke=[(34, 31, 45, 38)], faeden=[44], zuege=[(20, 1, 6), (44, 1, 4)]),       # Beine
    ],
    'lucky-puppet-laki': [
        dict(rechtecke=[(29, 20, 34, 31)], faeden=[31], zuege=[(4, 1, 6), (28, 1, 6)]),        # linke Hand
        dict(rechtecke=[(44, 24, 48, 32)], faeden=[45], zuege=[(12, 1, 6), (36, 1, 6)]),       # rechte Hand
        dict(rechtecke=[(36, 33, 46, 38)], faeden=[44], zuege=[(20, 1, 6), (44, 1, 4)]),       # Beine
        dict(rechtecke=[(33, 10, 43, 21)], faeden=[33, 36], zuege=[(8, 1, 4), (32, 1, 4)]),    # Kopf
    ],
    'preserving-puppet-vinny': [
        dict(rechtecke=[(22, 12, 33, 30)], faeden=[26, 32], zuege=[(4, 2, 8), (28, 2, 8)]),    # Arm mit Blume
        dict(rechtecke=[(44, 19, 50, 33)], faeden=[44, 46], zuege=[(16, 1, 6), (40, 1, 6)]),   # rechter Arm
        dict(rechtecke=[(33, 10, 43, 21)], faeden=[34, 37, 39], zuege=[(10, 1, 4), (34, 1, 4)]),  # Kopf
    ],
}


def zug(i, zuege):
    """Hub eines Glieds (≤ 0): ein Zug der Höhe 2 steigt 1 → 2 → 1, einer der Höhe 1 hebt nur 1 px."""
    for start, hoch, dauer in zuege:
        t = i - start
        if 0 <= t < dauer:
            if hoch == 1:
                return -1
            rand = max(1, dauer // 4)
            return -1 if (t < rand or t >= dauer - rand) else -2
    return 0


def koerper(i):
    """Die Puppe sackt 1 px in ihre Fäden (zweimal je Loop)."""
    return 1 if math.sin(L.sinus(i, 24)) > 0.6 else 0


def animiere(slug):
    spr = L.lade(slug)
    sh, sw = spr.shape[:2]
    _, faeden, (ox, oy) = PE.ausschneiden(slug)
    H, W = sh + PT + PB, sw + PL + PR
    # freie Fadenpixel vom Sprite trennen (Figur bleibt)
    frei = np.zeros((sh, sw), bool)
    for f in faeden:
        for y in range(0, f['y_bis'] + 1):
            c = tuple(int(v) for v in spr[y, f['x'], :3])
            if spr[y, f['x'], 3] and c in (f['hell'], f['dunkel']):
                frei[y, f['x']] = True
    figur = spr.copy()
    figur[frei] = 0
    op = figur[..., 3] > 0
    yy, xx = np.mgrid[0:sh, 0:sw]
    # Glieder
    glieder, rest = [], op.copy()
    for g in GLIEDER[slug]:
        m = np.zeros((sh, sw), bool)
        for x0, y0, x1, y1 in g['rechtecke']:
            m |= (xx >= x0 - ox) & (xx <= x1 - ox) & (yy >= y0 - oy) & (yy <= y1 - oy)
        m &= rest
        rest &= ~m
        teil = figur.copy()
        teil[~m] = 0
        glieder.append((teil, [x - ox for x in g['faeden']], g['zuege']))
    rumpf = figur.copy()
    rumpf[~rest] = 0
    ys, xs = np.nonzero(op)
    kern = {'x': PL + int(xs.min()), 'y': PT + int(ys.min()), 'w': int(xs.max() - xs.min() + 1), 'h': int(ys.max() - ys.min() + 1)}

    def frame(i):
        f = L.leer(H, W)
        db = koerper(i)
        hub = {}
        for teil, fx, zuege in glieder:
            for x in fx:
                hub[x] = zug(i, zuege)
        for fd in faeden:                                     # Fäden: oben fest, unten am Haltepunkt ihres Teils
            ende = fd['y_bis'] + db + hub.get(fd['x'], 0)
            for y in range(0, ende + 1):
                f[PT + y, PL + fd['x']] = (*(fd['hell'] if y % 2 == fd['phase'] else fd['dunkel']), 255)
        L.einsetzen(f, rumpf, PL, PT + db)
        for teil, fx, zuege in glieder:
            z = zug(i, zuege)
            for d in range(0, z - 1, -1):                     # auf jeder Stufe: das Glied streckt sich, statt abzureißen
                L.einsetzen(f, teil, PL, PT + db + d)
        return f

    frames = [frame(i) for i in range(N)]
    assert (frames[0][PT:PT + sh, PL:PL + sw] == spr).all(), f'{slug}: Frame 0 ist nicht das Original'
    L.pruefe(frames, quelle=spr)
    return frames, kern


if __name__ == '__main__':
    args = sys.argv[1:]
    prev = None
    if '--preview' in args:
        i = args.index('--preview')
        prev = args[i + 1]
        del args[i:i + 2]
    for slug in (args or list(KARTEN)):
        frames, kern = animiere(slug)
        L.speichern(slug, KARTEN[slug], frames, MS, prev,
                    extra={'kern': kern, 'anchorX': kern['x'] + kern['w'] / 2})
        if prev:
            L.streifen(prev + '/' + slug + '-strip.png', frames, spalten=12, scale=6)
