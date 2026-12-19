#!/usr/bin/env python3
# Mondlose Nachtfassungen der gemalten Gesprächshintergründe:  python3 academy/tools/bg-nomoon.py [name …]
#
# OPEN O-190 (Spielgestalter 18.12.2026, „wie empfohlen“): Die Nachtbilder haben einen fest gemalten vollen Mond. In Nächten, in
# denen laut STORY.moon kein Mond am Himmel steht (Neumond, untergegangen, nur eine dünne Sichel, bedeckt), zeigt das Spiel statt
# <name>_night.png die Fassung <name>_night_nomoon.png, wenn es sie gibt (bgFile in academy/src/_tail.html, Verzeichnis „nomoon“ in
# tools/bg-index.js). Dieses Werkzeug schreibt sie als ABGELEITETE KOPIE: das Original bleibt unangetastet; Mondscheibe und Hof werden
# mit dem Himmel desselben Bildes übermalt.
#
#   Der Himmel dieser Bilder ist zeilenweise gemalt: jede Zeile ein Raster mit Periode 4 (Bayer-Mischung zweier Himmelstöne). Für
#   jede Zeile nimmt das Werkzeug das Muster weit weg vom Mond (häufigste Farbe je Spalte mod 4, nur Pixel, die sich alle 4 Spalten
#   wiederholen — Palmwedel und Sterne fallen so heraus) und setzt es im Kreis um den Mond auf jedes Himmels- und Hofpixel: Himmel =
#   eine Farbe der Zeilenmuster dieser Höhe bis 45 Zeilen tiefer (der Hof hellt mit den Tönen tieferer Zeilen auf), Hof = eine Farbe,
#   die im Kasten „free“ im selben Abstand vom Mond vom Zeilenmuster abweicht (sehr dunkle Töne ausgenommen: die gehören den Palmen).
#   Was weder Himmel noch Hof ist (Palmen, Dächer, Sterne außerhalb der Scheibe), bleibt. Auf die Fläche der Scheibe kommen ein paar
#   Sterne aus den Sternfarben des Bildes, so dicht wie im übrigen Himmel. Neue Farben entstehen nicht (geprüft): nur Farben des
#   Originals (die gemalten Hintergründe sind Kunst des Gestalters und liegen nicht auf der 256-Farben-Palette; die Kopie bringt
#   keine Farbe dazu). Pixelgenau, keine Glättung. Nach dem Lauf das Ergebnis ansehen (Palmenränder im Hof).
#
# Die Fassung ist ein Notbehelf aus dem vorhandenen Bild: Der Spielgestalter kann sie jederzeit durch eigene Kunst ersetzen (einfach
# die Datei <name>_night_nomoon.png überschreiben und den Eintrag hier löschen, sonst schreibt ein neuer Lauf sie wieder).
#
# Tabelle: Mittelpunkt c (x, y) der Mondscheibe, Radius der Scheibe (disc) und des Hofs (halo), unterste Himmelszeile, die übermalt
# werden darf (ymax), und Kästen (x0, y0, x1, y1) reinen Himmels ohne Palmen o. Ä. (free), in denen die Farben des Hofs gelernt werden.
# Neue Bilder hier eintragen (z. B. commons_shore, beach_cove, headland, night_path), danach node academy/tools/bg-index.js.
import os, sys, random
import numpy as np
from collections import Counter
from PIL import Image

MOONS = {
    'commons_beach_night': {'c': (167, 47), 'disc': 17, 'halo': 118, 'ymax': 150, 'free': [(100, 0, 268, 82), (125, 83, 268, 100)]},
}
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
BG = os.path.join(ROOT, 'public', 'academy', 'assets', 'bg')


def row_pattern(a, y, cx, halo):
    """Himmelsmuster der Zeile y: je Spalte mod 4 die häufigste Farbe weit weg vom Mond, nur periodisch wiederholte Pixel."""
    h, w, _ = a.shape
    pat = []
    for p in range(4):
        c = Counter()
        for x in range(p, w, 4):
            if abs(x - cx) <= halo or x < 4 or x >= w - 4: continue
            col = tuple(a[y, x])
            if tuple(a[y, x - 4]) == col and tuple(a[y, x + 4]) == col: c[col] += 1
        pat.append(c.most_common(1)[0][0] if c else None)
    return pat


def retouch(name, spec):
    src = os.path.join(BG, name + '.png'); dst = os.path.join(BG, name + '_nomoon.png')
    a = np.array(Image.open(src).convert('RGB'))
    h, w, _ = a.shape
    cx, cy = spec['c']; R_d, R_h, ymax = spec['disc'], spec['halo'], spec['ymax']
    pats = {y: row_pattern(a, y, cx, R_h) for y in range(0, min(h, ymax + 1))}
    yy, xx = np.mgrid[0:h, 0:w]; d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    # Farben des Hofs je Abstand (2-px-Ringe), gelernt im freien Himmel (Kästen „free“): nur, was vom Zeilenmuster abweicht; Sterne
    # (hell) und Scheibe ausgenommen
    box = np.zeros((h, w), dtype=bool)
    for x0, y0, x1, y1 in spec['free']: box[y0:y1 + 1, x0:x1 + 1] = True
    free = box & (d > R_d + 1) & (d <= R_h + 2) & (a.sum(axis=2) < 300)
    ring = {}
    for y, x in zip(*np.nonzero(free)):
        if y <= ymax and tuple(a[y, x]) == pats[y][x % 4]: continue   # gewöhnlicher Himmel der Zeile: das regelt „near“ unten
        if int(a[y, x].sum()) < 75: continue                           # sehr dunkle Töne gehören den Palmen (der Hof hellt nur auf)
        ring.setdefault(int(d[y, x]) // 2, set()).add(tuple(a[y, x]))
    def halo_col(col, r):
        k = int(r) // 2
        return any(col in ring.get(k + j, ()) for j in (-1, 0, 1))
    out = a.copy(); changed = 0
    for y in range(0, min(h, ymax + 1)):
        p = pats[y]
        # Himmel dieser Höhe und etwas tiefer (der Hof hellt mit den Tönen tieferer Zeilen auf; Palmen sind dunkler als jeder Himmel darunter)
        near = set(c for yy2 in range(max(0, y - 3), min(ymax, y + 45) + 1) for c in pats[yy2] if c is not None)
        for x in range(max(0, cx - R_h), min(w, cx + R_h + 1)):
            if d[y, x] > R_h or p[x % 4] is None: continue
            col = tuple(a[y, x])
            if d[y, x] <= R_d or col in near or halo_col(col, d[y, x]):   # Scheibe samt Rand ganz, sonst nur Himmel und Hof
                if col != p[x % 4]: out[y, x] = p[x % 4]; changed += 1
    # Sterne auf der Fläche der Scheibe: Dichte und Farben wie im übrigen Himmel (alles, was im Himmelsband kein Himmel ist und hell)
    lum = a.sum(axis=2)
    band = (yy <= ymax) & (d > R_h)
    starlike = band & (lum >= 300)
    skyband = band & (lum < 300)
    dens = starlike.sum() / max(1, (starlike | skyband).sum())
    stars = Counter(tuple(c) for c in a[starlike])
    cols = [c for c, _ in stars.most_common(4)]
    rng = random.Random(name)
    area = [(x, y) for y in range(cy - R_d, cy + R_d + 1) for x in range(cx - R_d, cx + R_d + 1) if d[y, x] <= R_d]
    for _ in range(int(round(dens * len(area)))):
        x, y = rng.choice(area); out[y, x] = cols[rng.randrange(len(cols))]; changed += 1
    new = set(map(tuple, out.reshape(-1, 3))) - set(map(tuple, a.reshape(-1, 3)))
    if new: raise SystemExit(name + ': neue Farben entstanden: ' + str(sorted(new)[:8]))
    Image.fromarray(out).save(dst, optimize=True)
    print('%s → %s: %d Pixel übermalt, %d Sterne auf der Scheibe (Dichte %.4f)' % (name, os.path.basename(dst), changed, int(round(dens * len(area))), dens))


if __name__ == '__main__':
    names = sys.argv[1:] or sorted(MOONS)
    for n in names:
        n = n[:-4] if n.endswith('.png') else n
        if n not in MOONS: raise SystemExit('Kein Eintrag in MOONS: ' + n)
        retouch(n, MOONS[n])
