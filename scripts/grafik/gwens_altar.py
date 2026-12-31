#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Gwen's Altar" backen (public/areas/gwens-altar/*.png).

Aufruf:  python3 scripts/grafik/gwens_altar.py [vorschau-ordner]

Szene (Kunsthoehe 100, Komponente `GwensAltarOverlay` in public/app-areas.jsx): eine Blutkapelle. Rosettenfenster aus
rotem Glas ueber einem Stufenaltar mit gekroentem Schaedel, Pfeiler, Ketten, Leuchter, Blutrinnen und zwei Lachen.
Licht vom Fenster (oben, Mitte) und von links oben; jede Flaeche ist eine Helligkeit 0..1 auf einer Palettenrampe,
zwischen zwei Stufen per 4x4-Bayer-Raster gemischt (nie Alpha, nie fremde Farben - `speichern` prueft jede Farbe).

Ebenen:
  szene.png   240x100  Versatzstueck (deckend)
  rand.png     96x100  Kachel fuer breite Bretter (Mauer, Lanzettfenster, Boden); Szenenspalte x = Kachelspalte (x+24) mod 96
  glut.png    240x100  Fensterglut (nur die hellsten Scheiben und ihr Schein), wird hart ein- und ausgeblendet
  flamme.png   15x7    Kerzenflamme 5x7, 3 Bilder nebeneinander
  tropfen.png   3x5    Blutstropfen
  welle.png    36x5    Aufschlag in der Lache 9x5, 4 Bilder
  fleder.png   18x5    Fledermaus 9x5, 2 Bilder
  nebel.png   128x10   roter Bodendunst (Raster), wiederholbar
"""
import json, math, os, sys
from PIL import Image

WURZEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
ZIEL = os.path.join(WURZEL, 'public', 'areas', 'gwens-altar')
PALETTE = {c['hex'].lower() for c in json.load(open(os.path.join(WURZEL, 'data', 'palette.json'), encoding='utf-8'))['farben']}

W, H, T, VERSATZ = 240, 100, 96, 24
BODEN_Y = 62                                                                    # Wand | Boden

MAUER = ['#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51', '#59606e']
FLIESE = ['#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51', '#59606e', '#808898']
STEIN = ['#12101f', '#282834', '#3e3e51', '#59606e', '#808898', '#a5b0c0', '#c5b7a0', '#e2d8cb']
BLUT = ['#2a0404', '#520a0c', '#780000', '#c80000', '#c80000', '#ff491a']
GLAS = ['#2a0404', '#780000', '#c80000', '#ff491a', '#ff9a1a', '#fad54a', '#fffbd2']
GOLD = ['#332300', '#5a3c14', '#8b5b04', '#a87c00', '#c79e05', '#f8ca21', '#fbe181']
BEIN = ['#3a2412', '#886c44', '#b29466', '#ccb799', '#ebdcc1', '#fff8e8', '#ffffff']
UMRISS = '#08060c'

BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def bayer(x, y): return (BAYER[y & 3][x & 3] + 0.5) / 16.0
def kl(v, a=0.0, b=1.0): return a if v < a else b if v > b else v

def zufall(*k):
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / float(0x1000000)

def rampe(r, L, x, y, hart=0.6):
    i = kl(L) * (len(r) - 1); lo = int(i); f = i - lo
    f = kl((f - (1 - hart) / 2) / hart)
    return r[min(len(r) - 1, lo + (1 if f > bayer(x, y) else 0))]


class Bild:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.p = [[None] * w for _ in range(h)]
    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.p[y][x] = c
    def get(s, x, y): return s.p[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def mal(s, x, y, r, L, hart=0.6): s.set(x, y, rampe(r, L, x, y, hart))
    def form(s, pts, r, licht, umriss=UMRISS, hart=0.6):
        pts = set(pts)
        for x, y in pts: s.mal(x, y, r, licht(x, y), hart)
        if umriss:
            for x, y in pts:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (x + dx, y + dy) not in pts: s.set(x + dx, y + dy, umriss)
    def speichern(s, name):
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); px = im.load()
        for y in range(s.h):
            for x in range(s.w):
                c = s.p[y][x]
                if c is None: continue
                assert c.lower() in PALETTE, (name, c)
                px[x, y] = (int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16), 255)
        os.makedirs(ZIEL, exist_ok=True); im.save(os.path.join(ZIEL, name), optimize=True)
        return im

def kasten(x0, y0, x1, y1): return [(x, y) for y in range(y0, y1) for x in range(x0, x1)]
def oval(cx, cy, rx, ry): return [(x, y) for y in range(int(cy - ry), int(cy + ry) + 1) for x in range(int(cx - rx), int(cx + rx) + 1) if ((x - cx) / (rx + .3)) ** 2 + ((y - cy) / (ry + .3)) ** 2 <= 1]

def licht_von_oben(x0, y0, x1, y1, base, amp=.3, seed=1):
    def f(x, y):
        u, v = (x - x0 + .5) / max(1, x1 - x0), (y - y0 + .5) / max(1, y1 - y0)
        L = base + amp * (0.5 - u) * .7 + amp * (0.5 - v) * .5 + (zufall(x // 2, y // 2, seed) - .5) * .09
        if y == y0: L += .16
        if x == x0: L += .06
        if y == y1 - 1: L -= .14
        if x == x1 - 1: L -= .10
        return L
    return f


# ── Wand und Boden (periodisch in T, damit Kachel und Szene nahtlos sind) ──────────────────────────────
def grund(b, wx0, schein=True):
    for y in range(BODEN_Y):
        for x in range(b.w):
            wx = (x + wx0) % T; lage = y // 6; fx = (wx + (6 if lage % 2 else 0)) % 12
            L = .30 + (zufall(((wx + (6 if lage % 2 else 0)) % T) // 12, lage, 3) - .5) * .18
            if y % 6 == 0: L += .12
            if y % 6 == 5 or fx == 11: L -= .2
            if fx == 0: L += .08
            L -= .16 * kl((10 - y) / 10)                                         # Gewoelbe oben im Dunkel
            if schein: L += .36 * kl(1 - math.hypot(x - 120, (y - 24) * 1.25) / 62) ** 1.6
            b.mal(x, y, MAUER, L)
    # Fliesenboden: Reihen nach vorn groesser
    reihen = [BODEN_Y, 66, 71, 77, 85, 100]
    for i in range(len(reihen) - 1):
        y0, y1 = reihen[i], reihen[i + 1]; pw = [8, 12, 16, 24, 32][i]
        for y in range(y0, y1):
            for x in range(b.w):
                wx = (x + wx0 + (pw // 2 if i % 2 else 0)) % T
                L = .34 + (zufall(wx // pw, i, 9) - .5) * .16 + i * .025
                if y == y0: L += .14
                if y == y1 - 1 or wx % pw == pw - 1: L -= .2
                if wx % pw == 0: L += .08
                if schein: L += .24 * kl(1 - math.hypot((x - 120) * .7, (y - 70) * 1.6) / 52)
                if zufall(x + wx0, y, 77) < .012: L -= .16
                b.mal(x, y, FLIESE, L)

def lanzette(b, cx, y0, y1, halb, seed, glut=None):
    """Spitzbogenfenster mit rotem Glas; Bleiruten; `glut` sammelt die hellsten Scheiben."""
    def innen(x, y, h):
        if y1 >= y >= y0 + h: return abs(x - cx) <= h
        if y < y0 + h: return math.hypot(abs(x - cx) + h, y - (y0 + h)) <= 2 * h + .3 and y >= y0 - h
        return False
    for y in range(y0 - halb, y1 + 2):
        for x in range(cx - halb - 3, cx + halb + 4):
            if innen(x, y, halb): continue
            if innen(x, y, halb + 2): b.mal(x, y, STEIN, .55 - (x - cx) / (halb * 6) - (y - y0) / 140)
    for y in range(y0 - halb, y1 + 1):
        for x in range(cx - halb, cx + halb + 1):
            if not innen(x, y, halb): continue
            if x == cx or (y - y0) % 8 == 3 or abs(x - cx) == halb: b.set(x, y, UMRISS); continue
            zelle = zufall((x - cx + 20) // 4, (y - y0 + 40) // 4, seed)
            L = .30 + zelle * .42 - (y - y0) / max(1, y1 - y0) * .16 - abs(x - cx) / halb * .08
            b.mal(x, y, GLAS, L, hart=.5)
            if glut is not None and zelle > .72: glut.mal(x, y, GLAS, L + .24, hart=.5)

def rosette(b, cx, cy, R, glut):
    for y in range(cy - R - 4, cy + R + 5):
        for x in range(cx - R - 4, cx + R + 5):
            d = math.hypot(x - cx, y - cy)
            if R < d <= R + 3.4:
                L = .62 - (x - cx) / (R * 5) - (y - cy) / (R * 4)
                if d > R + 2.4: b.set(x, y, UMRISS)
                else: b.mal(x, y, STEIN, L)
            elif d <= R:
                w = math.atan2(y - cy, x - cx); seg = int((w + math.pi) / (2 * math.pi) * 12) % 12
                speiche = min(abs((w + math.pi) / (2 * math.pi) * 12 - k) for k in range(13)) * (2 * math.pi / 12) * d
                if speiche < .75 or abs(d - R * .42) < .8 or abs(d - R * .98) < .6: b.set(x, y, UMRISS); continue
                if d < R * .2: L, r = .9 - d / R, GLAS
                elif d < R * .42: L, r = .62 - (seg % 2) * .2, GLAS
                else: L, r = (.56 if seg % 2 else .36) - (d - R * .7) / R * .5 + (zufall(seg, int(d // 4), 5) - .5) * .25, GLAS
                b.mal(x, y, r, L, hart=.5)
                if d < R * .42 or (seg % 2 and d < R * .75): glut.mal(x, y, r, L + .22, hart=.5)
    # Schein um die Rosette (Raster)
    for y in range(0, BODEN_Y):
        for x in range(cx - R - 22, cx + R + 23):
            d = math.hypot(x - cx, y - cy)
            if R + 4 < d < R + 20 and (1 - (d - R - 4) / 16) * .34 > bayer(x, y): glut.set(x, y, '#520a0c' if d > R + 11 else '#780000')

def pfeiler(b, x0, breite, seed):
    for x in range(x0, x0 + breite):
        u = (x - x0 + .5) / breite
        for y in range(0, BODEN_Y + 2):
            L = .46 + .26 * math.cos(math.pi * (u - .3)) - .1 + (zufall(x // 2, y // 3, seed) - .5) * .1 - kl((12 - y) / 12) * .2
            if (y % 11) == 10: L -= .16
            if (y % 11) == 0: L += .08
            if (x - x0) % 3 == 2: L -= .07
            b.mal(x, y, STEIN[:6], L)
        b.set(x0 - 1, 0, UMRISS)
    for y in range(0, BODEN_Y + 2): b.set(x0 - 1, y, UMRISS); b.set(x0 + breite, y, UMRISS)
    for y0, hh, ueber in ((11, 4, 3), (BODEN_Y - 3, 6, 3)):
        b.form(kasten(x0 - ueber, y0, x0 + breite + ueber, y0 + hh), STEIN[:7], licht_von_oben(x0 - ueber, y0, x0 + breite + ueber, y0 + hh, .5, seed=seed + y0))

def rinne(b, pts, dicke):
    """Blutband entlang von Stuetzpunkten im Boden: dunkler Rand, helle Glanzkante oben."""
    zellen = {}
    for i in range(len(pts) - 1):
        (xa, ya, da), (xb, yb, db) = pts[i], pts[i + 1]
        n = int(max(abs(xb - xa), abs(yb - ya)) * 2) + 1
        for k in range(n + 1):
            t = k / n; cx, cy, d = xa + (xb - xa) * t, ya + (yb - ya) * t, (da + (db - da) * t) * dicke
            for y in range(int(cy - d * .5 - 1), int(cy + d * .5 + 2)):
                for x in range(int(cx - d - 1), int(cx + d + 2)):
                    q = ((x - cx) / (d + .3)) ** 2 + ((y - cy) / (d * .5 + .3)) ** 2
                    if q <= 1: zellen[(x, y)] = min(q, zellen.get((x, y), 9))
    for (x, y), q in zellen.items():
        L = .62 - q * .22 + (zufall(x // 3, y, 4) - .5) * .14
        b.mal(x, y, BLUT, L, hart=.7)
    for (x, y) in zellen:
        if (x, y - 1) not in zellen: b.set(x, y - 1, UMRISS)
        elif (x, y - 2) not in zellen and zufall(x, y, 12) < .3: b.set(x, y, '#ff491a')
        if (x, y + 1) not in zellen: b.set(x, y + 1, '#59606e')

def schaedel(b, cx, cy):
    kopf = oval(cx, cy, 7, 6) + kasten(cx - 4, cy + 4, cx + 5, cy + 9)
    b.form(kopf, BEIN, lambda x, y: .72 - (x - cx) / 22 - (y - cy) / 24)
    for dx in (-3, 3):
        for x, y in oval(cx + dx, cy + 1, 2, 1.6): b.set(x, y, UMRISS)
        b.set(cx + dx, cy + 1, '#ff491a'); b.set(cx + dx - 1, cy + 1, '#c80000')
    b.set(cx, cy + 4, UMRISS); b.set(cx, cy + 3, UMRISS)
    for dx in (-3, -1, 1, 3): b.set(cx + dx, cy + 7, '#3a2412'); b.set(cx + dx, cy + 8, '#3a2412')
    krone = kasten(cx - 7, cy - 6, cx + 8, cy - 3)
    for dx, h in ((-7, 4), (-4, 2), (0, 6), (4, 2), (7, 4)):
        krone += [(cx + dx + i, cy - 7 - j) for j in range(h) for i in (-1, 0, 1) if abs(i) <= (h - 1 - j) // 2]
    krone = [(x, y) for x, y in krone if cx - 7 <= x <= cx + 7]
    b.form(krone, GOLD, lambda x, y: .78 - (x - cx) / 24 - (y - (cy - 8)) / 30)
    b.set(cx, cy - 5, '#c80000'); b.set(cx - 4, cy - 5, '#c80000'); b.set(cx + 4, cy - 5, '#c80000')

KERZEN = [(103, 45), (110, 47), (130, 47), (137, 45), (84, 47), (80, 50), (88, 50), (156, 47), (152, 50), (160, 50)]   # Dochte (auch in der Komponente)

def kerze(b, x, docht):
    unten = 52 if 96 <= x <= 144 else 56
    b.form(kasten(x - 1, docht + 1, x + 2, unten), BEIN, lambda px, py: .78 - (px - x + 1) * .2 - (py - docht) / 40)
    b.set(x + 1, docht + 3, '#ebdcc1'); b.set(x, docht, UMRISS)

def leuchter(b, cx):
    b.form(kasten(cx - 1, 56, cx + 2, 72), GOLD, lambda x, y: .6 - (x - cx) / 6 - (y - 56) / 60)
    b.form(kasten(cx - 6, 55, cx + 7, 57), GOLD, lambda x, y: .7 - (x - cx) / 20)
    b.form(oval(cx, 73, 6, 2), GOLD, lambda x, y: .6 - (x - cx) / 14 - (y - 72) / 8)
    b.form(oval(cx, 61, 2, 2), GOLD, lambda x, y: .75 - (x - cx) / 6 - (y - 61) / 6)

def altar(b):
    # Stufen
    for x0, y0, x1, y1, base in ((88, 66, 152, 71, .40), (93, 61, 147, 66, .48)):
        b.form(kasten(x0, y0, x1, y1), STEIN, licht_von_oben(x0, y0, x1, y1, base, seed=x0))
    # Tisch
    b.form(kasten(101, 55, 139, 61), STEIN[:7], licht_von_oben(101, 55, 139, 61, .42, seed=8))
    b.form(kasten(97, 51, 143, 55), STEIN, licht_von_oben(97, 51, 143, 55, .62, seed=9))
    # rotes Tuch mit Goldsaum und Zeichen
    tuch = kasten(111, 52, 130, 60) + [(x, 60 + j) for x in range(111, 130) for j in range(1, 4) if abs(x - 120) <= 9 - j * 3]
    b.form(tuch, BLUT, lambda x, y: .66 - (x - 111) / 60 - (y - 52) / 50 + (.14 if (x - 111) % 5 == 1 else 0))
    for x in range(111, 130): b.mal(x, 54, GOLD, .72 - (x - 111) / 60)
    for x, y in ((120, 56), (119, 57), (121, 57), (120, 58), (120, 59), (118, 58), (122, 58)): b.set(x, y, '#f8ca21')
    # Blut auf der Platte und Faeden ueber die Kante
    for x in range(99, 141):
        if zufall(x, 31) < .7: b.set(x, 51, '#c80000' if x % 3 else '#c80000')
    for x, l in ((101, 7), (106, 4), (133, 9), (137, 5)):
        for y in range(52, 52 + l): b.set(x, y, '#c80000' if y < 50 + l else '#780000')
        b.set(x, 52 + l, '#c80000')
    schaedel(b, 120, 41)
    for x, d in KERZEN[:4]: kerze(b, x, d)

def kette(b, x, lang, seed):
    y = 0
    while y < lang:
        for dx, dy in ((0, 0), (1, 1), (1, 2), (0, 3), (-1, 1), (-1, 2)): b.set(x + dx, y + dy, '#59606e' if dx <= 0 else '#282834')
        b.set(x, y + 4, '#808898' if (y // 4 + seed) % 3 == 0 else '#3e3e51'); y += 5
    for dx, dy in ((0, 0), (0, 1), (-1, 2), (1, 2), (-2, 3), (2, 3), (-2, 4), (2, 4), (-1, 5), (0, 5)): b.set(x + dx, y + dy, '#a5b0c0' if dx < 0 else '#59606e')


def szene():
    b, glut = Bild(W, H), Bild(W, H)
    grund(b, VERSATZ)
    for cx, s in ((64, 11), (176, 12)): lanzette(b, cx, 18, 47, 7, s, glut)
    rosette(b, 120, 20, 16, glut)
    pfeiler(b, 36, 11, 21); pfeiler(b, 193, 11, 22)
    # Rinnen: von den Stufen nach vorn in zwei Lachen
    rinne(b, [(112, 71, 1.6), (106, 77, 2.2), (86, 80, 2.0), (66, 86, 2.8), (50, 90, 7.0)], 1.25)
    rinne(b, [(128, 71, 1.6), (136, 78, 2.2), (158, 82, 2.0), (174, 87, 3.0), (192, 91, 7.5)], 1.25)
    rinne(b, [(44, 90, 8.0), (52, 92, 9.0), (64, 91, 4.0)], 1.3)
    rinne(b, [(186, 91, 8.0), (196, 93, 10.0), (206, 92, 5.0)], 1.3)
    altar(b)
    for cx in (84, 156): leuchter(b, cx)
    for x, d in KERZEN[4:]: kerze(b, x, d)
    for x, l, s in ((20, 30, 1), (55, 14, 2), (86, 9, 0), (154, 12, 1), (187, 18, 2), (221, 34, 0)):
        kette(b, x, l, s)
    return b, glut

def rand():
    b = Bild(T, H)
    grund(b, 0, schein=False)
    lanzette(b, 48, 18, 44, 6, 41)
    kette(b, 12, 22, 1); kette(b, 80, 12, 2)
    # Wandleuchter
    for cx in (20, 76):
        b.form(kasten(cx - 3, 38, cx + 4, 40), GOLD, lambda x, y: .6 - (x - cx) / 12)
        b.form(kasten(cx - 1, 31, cx + 2, 38), BEIN, lambda x, y: .75 - (x - cx + 1) * .2)
        for x, y, c in ((cx, 28, '#fffbd2'), (cx, 29, '#fad54a'), (cx - 1, 29, '#ff9a1a'), (cx + 1, 30, '#ff491a'), (cx, 30, '#fad54a'), (cx, 27, '#ff9a1a')): b.set(x, y, c)
        for y in range(20, 40):
            for x in range(cx - 9, cx + 10):
                d = math.hypot(x - cx, y - 29)
                if 3 < d < 9 and (1 - d / 9) * .5 > bayer(x, y) and b.get(x, y) != UMRISS: b.set(x, y, '#520a0c')
    return b

def flamme():
    b = Bild(15, 7)
    for f, form in enumerate((['..1..', '..2..', '.232.', '.343.', '24542', '.343.', '..2..'], ['.1...', '..2..', '..32.', '.243.', '23542', '.344.', '..2..'], ['...1.', '..2..', '.23..', '.342.', '24532', '.443.', '..2..'])):
        for y, z in enumerate(form):
            for x, ch in enumerate(z):
                if ch != '.': b.set(f * 5 + x, y, ['#c80000', '#ff491a', '#ff9a1a', '#fad54a', '#fffbd2'][int(ch) - 1])
    return b

def tropfen():
    b = Bild(3, 5)
    for x, y, c in ((1, 0, '#780000'), (1, 1, '#c80000'), (0, 2, '#c80000'), (1, 2, '#ff491a'), (2, 2, '#780000'), (0, 3, '#c80000'), (1, 3, '#c80000'), (2, 3, '#780000'), (1, 4, '#520a0c')): b.set(x, y, c)
    return b

def welle():
    b = Bild(36, 5)
    formen = [{(4, 2), (4, 1), (3, 3), (5, 3)}, {(2, 3), (3, 3), (5, 3), (6, 3), (4, 0), (3, 1), (5, 1)}, {(1, 3), (2, 4), (6, 4), (7, 3), (4, 4), (2, 1), (6, 1)}, {(0, 3), (8, 3), (3, 4), (5, 4)}]
    for f, pts in enumerate(formen):
        for x, y in pts: b.set(f * 9 + x, y, '#ff491a' if y < 3 else '#c80000')
    return b

def fleder():
    b = Bild(18, 5)
    for f, form in enumerate((['#.......#', '##.....##', '.###.###.', '..#####..', '....#....'], ['.........', '.........', '..#####..', '.##.#.##.', '##.....##'])):
        for y, z in enumerate(form):
            for x, ch in enumerate(z):
                if ch == '#': b.set(f * 9 + x, y, '#08060c')
    return b

def nebel():
    b = Bild(128, 10)
    for y in range(10):
        for x in range(128):
            a = 2 * math.pi * x / 128
            d = (math.sin(3 * a + y * .5) * .5 + math.sin(7 * a + 2 + y * .9) * .3 + .45) * math.sin(math.pi * (y + .5) / 10)
            if d * .34 > bayer(x, y): b.set(x, y, '#780000' if d > .62 else '#520a0c')
    return b


if __name__ == '__main__':
    s, g = szene(); r = rand()
    bilder = {'szene.png': s.speichern('szene.png'), 'glut.png': g.speichern('glut.png'), 'rand.png': r.speichern('rand.png')}
    for name, f in (('flamme.png', flamme), ('tropfen.png', tropfen), ('welle.png', welle), ('fleder.png', fleder), ('nebel.png', nebel)):
        f().speichern(name)
    if len(sys.argv) > 1:
        blatt = Image.new('RGBA', (432, 100), (0, 0, 0, 255))
        for x in range(-96 + (96 - VERSATZ), 432, 96): blatt.paste(bilder['rand.png'], (x, 0), bilder['rand.png'])
        blatt.paste(bilder['szene.png'], (96, 0), bilder['szene.png'])
        for x, d in KERZEN:
            fl = Image.open(os.path.join(ZIEL, 'flamme.png')).crop((0, 0, 5, 7)); blatt.paste(fl, (96 + x - 2, d - 6), fl)
        blatt.resize((432 * 3, 300), Image.NEAREST).save(os.path.join(sys.argv[1], 'altar.png'))
