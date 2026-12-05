#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Pixelify Sans der Academy: die Ziffer 5 neu gepixelt.

Die Original-5 (oben rund, Mitte als Diagonale) war auf dem 5×7-Raster kaum von einem S zu unterscheiden; in der
Kopfleiste las sich „1555 SC“ wie „1SSS SC“. Neue Form, im Aufbau wie die 6, aber oben flach mit eckiger Ecke links:

    #####
    #....
    #....
    ####.
    ....#
    #...#
    .###.

Die Schrift ist variabel (wght 400–700). Jede Pixel-Lauflänge wird ein Rechteck; seine Kanten liegen je nach Seite der
Tinte auf den Linien der Schrift (dieselben Werte wie bei allen anderen Glyphen, abgelesen aus Normal- und Fett-Fassung).
Die Rechtecke überlappen sich an den Stößen wie in den Original-Glyphen (OVERLAP_SIMPLE gesetzt).

Aufruf: python3 academy/tools/font-five.py [pfad/zu/pixelify-latin.woff2]   (Standard: public/academy/fonts/…)
Idempotent: Ist die 5 schon umgebaut, passiert nichts. tools/build-game.js ruft das Skript nach dem Kopieren der Schriften auf.
"""
import os
import sys

from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates, flagOverlapSimple
from fontTools.ttLib.tables.TupleVariation import TupleVariation

BILD = [            # oben → unten
    '#####',
    '#....',
    '#....',
    '####.',
    '....#',
    '#...#',
    '.###.',
]

# Senkrechte Linien 0..5: L = Tinte rechts der Kante (linke Kante), R = Tinte links (rechte Kante)
L400 = [60, 151, 241, 333, 423]
L700 = [61, 149, 237, 326, 414]
R400 = [None, 161, 251, 343, 433, 525]
R700 = [None, 188, 276, 365, 453, 542]
# Waagrechte Linien 0..7 (von unten): A = Tinte über der Kante (Unterkante), B = Tinte darunter (Oberkante)
A400 = [-12, 78, 169, 260, 350, 440, 530]
A700 = [-11, 74, 160, 246, 331, 416, 501]
B400 = [None, 88, 179, 270, 359, 450, 540, 631]
B700 = [None, 125, 211, 297, 381, 467, 552, 638]


def rechtecke():
    """Lauflängen je Zeile, gleiche Spalten über mehrere Zeilen zusammengefasst: (c0, c1, r0, r1), Zeilen von unten."""
    zeilen = list(reversed(BILD))
    laeufe = []
    for r, z in enumerate(zeilen):
        c = 0
        while c < 5:
            if z[c] == '#':
                c0 = c
                while c < 5 and z[c] == '#':
                    c += 1
                laeufe.append([c0, c - 1, r, r])
            else:
                c += 1
    # senkrecht zusammenfassen
    out = []
    for l in sorted(laeufe, key=lambda t: (t[0], t[1], t[2])):
        if out and out[-1][0] == l[0] and out[-1][1] == l[1] and out[-1][3] == l[2] - 1:
            out[-1][3] = l[3]
        else:
            out.append(l)
    return out


def punkte(rs, L, R, A, B):
    pts, ends = [], []
    for c0, c1, r0, r1 in rs:
        x0, x1, y0, y1 = L[c0], R[c1 + 1], A[r0], B[r1 + 1]
        pts += [(x0, y0), (x0, y1), (x1, y1), (x1, y0)]   # im Uhrzeigersinn (TrueType-Außenkontur)
        ends.append(len(pts) - 1)
    return pts, ends


def main():
    pfad = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'academy', 'fonts', 'pixelify-latin.woff2')
    pfad = os.path.abspath(pfad)
    f = TTFont(pfad)
    name = f.getBestCmap()[ord('5')]
    glyf, gvar = f['glyf'], f['gvar']
    rs = rechtecke()
    p4, ends = punkte(rs, L400, R400, A400, B400)
    alt = glyf[name]
    if alt.numberOfContours == len(ends) and list(alt.getCoordinates(glyf)[0]) == p4:
        print('font-five: 5 ist schon umgebaut (' + os.path.basename(pfad) + ')')
        return
    p7, _ = punkte(rs, L700, R700, A700, B700)
    # Alte Variationen VOR dem Austausch lesen (gvar wird erst beim Zugriff entpackt, nach der Punktzahl der Glyphe) und
    # die per IUP weggelassenen Deltas auffüllen; von ihnen werden nur die vier Phantompunkte (Vorschub) übernommen.
    alt_pts = list(alt.getCoordinates(glyf)[0]); alt_ends = list(alt.endPtsOfContours)
    vmt = f['hmtx'][name]
    phantom0 = [(alt.xMin - vmt[1], 0), (alt.xMin - vmt[1] + vmt[0], 0), (0, 0), (0, 0)]
    alte = []
    for v in gvar.variations.get(name, []):
        v = TupleVariation(dict(v.axes), list(v.coordinates))
        if any(c is None for c in v.coordinates):
            v.calcInferredDeltas(GlyphCoordinates(alt_pts + phantom0), alt_ends)
        alte.append(v)
    g = Glyph()
    g.numberOfContours = len(ends)
    g.coordinates = GlyphCoordinates(p4)
    g.endPtsOfContours = ends
    g.flags = bytearray([1] * len(p4))
    g.flags[0] |= flagOverlapSimple
    g.program = alt.program if hasattr(alt, 'program') else None
    if g.program is None:
        from fontTools.ttLib.tables import ttProgram
        g.program = ttProgram.Program(); g.program.fromBytecode(b'')
    glyf[name] = g
    g.recalcBounds(glyf)
    # Fett-Fassung: Deltas je Punkt; die vier Phantompunkte (Vorschub) von der alten Variation übernehmen
    neu = []
    for v in alte:
        phantom = list(v.coordinates[-4:])
        d = [(b[0] - a[0], b[1] - a[1]) for a, b in zip(p4, p7)] + phantom
        neu.append(TupleVariation(dict(v.axes), d))
    gvar.variations[name] = neu
    f['maxp'].recalc(f)
    f.save(pfad)
    print('font-five: 5 neu gepixelt (' + os.path.basename(pfad) + ', ' + str(len(ends)) + ' Rechtecke)')


if __name__ == '__main__':
    main()
