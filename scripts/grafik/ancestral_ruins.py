#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Ancestral Ruins" backen (public/areas/ancestral-ruins/*.png).

Aufruf:  python3 scripts/grafik/ancestral_ruins.py [vorschau-ordner]

Szene (Kunsthoehe 100, Komponente `AncestralRuinsOverlay` in public/app-areas.jsx): ein ueberwuchertes Ahnenheiligtum bei Nacht.
Mondlicht von links oben; jede Flaeche wird ueber eine Helligkeit 0..1 auf eine Farbrampe aus data/palette.json gelegt und
zwischen zwei Stufen per 4x4-Bayer-Raster gemischt (nie Alpha, nie fremde Farben - `speichern` prueft jede Farbe).

Ebenen:
  szene.png      240x100  Versatzstueck (deckend): Mond, Tor des Heiligtums, zwei Ahnenkolosse, Saeulen, Hof, Vordergrund
  rand.png        96x100  Kachel fuer breite Bretter; setzt Himmel, Terrasse und Hof nahtlos fort (Szenenspalte x = Kachelspalte (x+24) mod 96)
  ranken-a/b.png 240x300  haengende Ranken, 3 Bilder senkrecht (Mitte, links, rechts)
  runen-a/b.png  480x100  Jade-Glut der Runen, 2 Bilder nebeneinander (mittel, hell mit Raster-Hof); dunkel = szene.png
  rand-runen.png  96x200  dasselbe fuer die Stele der Kachel, 2 Bilder senkrecht
  irrlicht.png    27x18   Irrlichter 9x9, 3 Bilder nebeneinander, Zeile 0 Jade, Zeile 1 Altgold
  ahne.png       105x26   aufsteigende Ahnenerscheinung 15x26, 7 Bilder (Raster-Dichte steigt und faellt)
  nebel.png      128x12   Nebelschwaden (Raster), wiederholbar
Die Zahlen, die die Komponente braucht (Orte der Erscheinungen …), stehen dort als Konstanten; wer hier Orte aendert, zieht sie dort nach.
"""
import json, math, os, sys
from PIL import Image

WURZEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
ZIEL = os.path.join(WURZEL, 'public', 'areas', 'ancestral-ruins')
PALETTE = {c['hex'].lower() for c in json.load(open(os.path.join(WURZEL, 'data', 'palette.json'), encoding='utf-8'))['farben']}

W, H, T, VERSATZ = 240, 100, 96, 24          # Szene, Kachel, Szenenspalte -> Kachelspalte
HOR = 40                                     # Oberkante der Terrasse
HOF = 46                                     # Beginn des Hofs

# ── Farbrampen (dunkel -> hell), alles Palettenfarben ─────────────────────────
HIMMEL = ['#08060c', '#12101f', '#1a1a2e', '#14285a', '#223962', '#2b457e', '#405f8c']
FERN = ['#08060c', '#12101f', '#1a1a2e', '#14285a']
HINTEN = ['#08060c', '#12101f', '#1a1a2e', '#282834', '#3e3e51', '#59606e', '#808898']
BEIN = ['#12101f', '#282834', '#3e3e51', '#59606e', '#808898', '#a5b0c0', '#c5b7a0', '#e2d8cb', '#fff8e8']
BODEN = ['#08060c', '#12101f', '#1a1a2e', '#282834', '#223962', '#2d4362']
JADE = ['#0f2412', '#1a4128', '#29663f', '#3b9159', '#5bbd7e', '#92d3a9', '#b3f9cf']
GOLD = ['#332300', '#5a3c14', '#8b5b04', '#a87c00', '#c79e05', '#f8ca21', '#fbe181']
MOOS = ['#0a1a04', '#18300a', '#2f4e1d', '#3a5a25', '#5b9438', '#80bf59']
WURZ = ['#08060c', '#1f0f04', '#27180c', '#3a2412', '#5a341a', '#6b4a2a']
MOND = ['#808898', '#a5b0c0', '#c5b7a0', '#e2d8cb', '#fff8e8', '#ffffff']

BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def bayer(x, y): return (BAYER[y & 3][x & 3] + 0.5) / 16.0
def kl(v, a=0.0, b=1.0): return a if v < a else b if v > b else v

def zufall(*k):
    """Fester Zufall 0..1 aus ganzen Zahlen."""
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / float(0x1000000)

def rauschen(x, y, s, seed=0):
    """Weiches Wertrauschen 0..1, Zellgroesse s."""
    gx, gy = x / s, y / s; x0, y0 = math.floor(gx), math.floor(gy); fx, fy = gx - x0, gy - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = zufall(x0, y0, seed), zufall(x0 + 1, y0, seed); c, d = zufall(x0, y0 + 1, seed), zufall(x0 + 1, y0 + 1, seed)
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy

def rampe(r, L, x, y, hart=0.5):
    """Helligkeit 0..1 -> Rampenfarbe; nur die mittlere Haelfte jedes Uebergangs wird gerastert (ruhige Flaechen, gerasterte Kanten)."""
    i = kl(L) * (len(r) - 1); lo = int(i); f = i - lo
    f = kl((f - (1 - hart) / 2) / hart)
    return r[min(len(r) - 1, lo + (1 if f > bayer(x, y) else 0))]


class Bild:
    def __init__(s, w, h, bx=0):
        s.w, s.h, s.bx = w, h, bx          # bx: Versatz fuers Bayer-Raster (Kachel und Szene rastern in Weltspalten)
        s.p = [[None] * w for _ in range(h)]
    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.p[y][x] = c
    def get(s, x, y):
        return s.p[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def mal(s, x, y, r, L, hart=0.5): s.set(x, y, rampe(r, L, x + s.bx, y, hart))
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


# ── Bausteine ───────────────────────────────────────────────────────────────
def block(b, x0, y0, x1, y1, r, base, amp=0.18, seed=1, kante=1.0, weg=None):
    """Steinquader [x0,x1) x [y0,y1): Licht von links oben, helle Ober-/linke Kante, dunkle Unter-/rechte Kante, Verwitterung."""
    w, h = max(1, x1 - x0), max(1, y1 - y0)
    for y in range(y0, y1):
        for x in range(x0, x1):
            if weg and weg(x, y): continue
            u, v = (x - x0 + .5) / w, (y - y0 + .5) / h
            L = base + amp * (0.5 - u) + amp * 0.6 * (0.5 - v) + (rauschen(x, y, 3.1, seed) - .5) * 0.16
            if y == y0: L += .13 * kante
            if x == x0 and h > 1: L += .07 * kante
            if y == y1 - 1 and h > 2: L -= .13 * kante
            if x == x1 - 1 and w > 2: L -= .12 * kante
            b.mal(x, y, r, L)

def saeule(b, x0, w, yt, yb, r, base, seed=1, bruch=0, kapitell=False, fuss=True):
    """Saeule: Zylinderschattierung (hell bei 30 % der Breite), Trommelfugen, optional gezackter Bruch oben."""
    for x in range(x0, x0 + w):
        u = (x - x0 + .5) / w
        prof = base + .26 * math.cos(math.pi * (u - .3)) - .04
        oben = yt + (int(zufall(x, seed, 7) * (bruch + 1)) if bruch else 0)
        if bruch and x == x0 + w - 1: oben += 1
        for y in range(oben, yb):
            L = prof + (rauschen(x, y, 2.7, seed) - .5) * .14
            k = (y - yt) % 7
            if k == 6: L -= .14
            if k == 0 and y > oben: L += .06
            if y == oben: L += .10
            if (x - x0) % 2 == 1 and w >= 5: L -= .035           # Kanneluren
            b.mal(x, y, r, L)
    if kapitell:
        block(b, x0 - 1, yt - 2, x0 + w + 1, yt, r, base + .08, seed=seed + 3)
    if fuss:
        block(b, x0 - 1, yb - 2, x0 + w + 1, yb, r, base - .02, seed=seed + 5)

def riss(b, x, y, n, r, seed, dx=1):
    """Riss: dunkle Zickzacklinie mit hellem Pixel links daneben (Bruchkante im Licht)."""
    for i in range(n):
        if b.get(x, y) is not None:
            if b.get(x - 1, y) is not None and i % 2 == 0: b.mal(x - 1, y, r, .78)
            b.set(x, y, r[1])
        y += 1
        if zufall(x, y, seed) < .55: x += dx if zufall(y, seed, 3) < .7 else -dx

def moos(b, x0, x1, y, seed, dichte=.75, tief=2, nur_auf=True):
    """Moospolster auf einer Oberkante: liegt auf y-1.. und haengt bis `tief` Pixel herab."""
    for x in range(x0, x1):
        if zufall(x, y, seed) > dichte: continue
        t = int(zufall(x, seed, 11) * (tief + 1))
        for k in range(-1 if zufall(x, seed, 5) < .5 else 0, t):
            if nur_auf and b.get(x, y + k) is None and k >= 0: continue
            L = .62 - k * .16 + (zufall(x, k, seed) - .5) * .25 - (x - x0) / max(1, x1 - x0) * .15
            b.mal(x, y + k, MOOS, L, hart=.8)

def rune(b, runen, x, y, form, gruppe, dunkel='#29663f'):
    """Kleine Jade-Rune (Zeilen aus '#'/'.'); merkt ihre Pixel fuer die Glut-Ebenen."""
    for j, zeile in enumerate(form):
        for i, ch in enumerate(zeile):
            if ch == '#':
                b.set(x + i, y + j, dunkel); runen.append((x + i, y + j, gruppe))

RUNEN = [
    ['#.#', '.#.', '#.#', '.#.'],
    ['###', '#..', '###', '..#'],
    ['.#.', '###', '.#.', '#.#'],
    ['#.#', '###', '#.#', '#.#'],
    ['##.', '.#.', '.##', '.#.'],
    ['#..', '###', '..#', '###'],
]

def strang(b, pts, dicke, r, base=.55):
    """Wurzel-/Aststrang entlang von Stuetzpunkten; Oberseite links hell, Unterseite dunkel."""
    for i in range(len(pts) - 1):
        (xa, ya, da), (xb, yb, db) = pts[i], pts[i + 1]
        n = int(max(abs(xb - xa), abs(yb - ya)) * 2) + 1
        for k in range(n + 1):
            t = k / n; cx, cy, d = xa + (xb - xa) * t, ya + (yb - ya) * t, (da + (db - da) * t) * dicke
            for yy in range(int(cy - d - 1), int(cy + d + 2)):
                for xx in range(int(cx - d - 1), int(cx + d + 2)):
                    ex, ey = xx + .5 - cx, yy + .5 - cy
                    if ex * ex + ey * ey <= d * d + .2:
                        L = base - (ex * .5 + ey * .9) / max(.6, d) * .34 + (zufall(xx, yy, 3) - .5) * .12
                        b.mal(xx, yy, r, L, hart=.7)

def ranke(frames, x, y0, laenge, seed, amp=2.0, blatt=.55):
    """Haengende Ranke in drei Bilder (Mitte, links, rechts): der obere Teil haengt fest, das Ende schwingt um `amp` Pixel."""
    for f, sw in enumerate((0, -1, 1)):
        b = frames[f]
        for t in range(laenge):
            k = t / max(1, laenge - 1)
            xx = x + int(round(math.sin(t * .55 + seed) * .7 + sw * amp * k ** 1.6))
            b.set(xx, y0 + t, '#18300a' if (t + seed) % 3 else '#2f4e1d')
            z = zufall(t, seed, 9)
            if t > 0 and z < blatt:
                links = zufall(t, seed, 4) < .5
                b.set(xx + (-1 if links else 1), y0 + t, '#5b9438' if links else '#3a5a25')
                if z < blatt * .3: b.set(xx + (-2 if links else 2), y0 + t + 1, '#3a5a25' if links else '#2f4e1d')
        # Blatt an der Spitze
        b.set(xx, y0 + laenge, '#3a5a25'); b.set(xx - 1, y0 + laenge, '#5b9438')


# ── Grund: Himmel, ferner Wald, Terrassenmauer, Hof (in Weltspalten periodisch mit T) ─────────────────────
REIHEN = [(46, 8), (50, 8), (55, 12), (61, 12), (68, 16), (76, 24), (86, 32), (100, 32)]     # (Oberkante, Plattenbreite); letzte = Ende

def fernhoehe(wx):
    a = 2 * math.pi * wx / T
    h = 6.5 + 2.6 * math.sin(a + 1.0) + 1.9 * math.sin(3 * a + 2.2) + 1.3 * math.sin(7 * a + .4) + 1.0 * math.sin(11 * a + 4.0)
    return h + (1.5 if zufall(int(wx) % T // 3, 77) < .3 else 0)

def grund(b, wx0, mond=None, sterne_seed=1, weg_fn=None):
    for y in range(b.h):
        for x in range(b.w):
            wx = x + wx0
            if y < HOR:
                L = .06 + .52 * (y / HOR) ** 1.15
                if mond:
                    d = math.hypot(x + .5 - mond[0], (y + .5 - mond[1]) * 1.0) - mond[2]
                    L += .50 * kl(1 - d / 24) ** 2.2
                b.mal(x, y, HIMMEL, L, hart=.85)
            else:
                b.set(x, y, BODEN[1])
    # Sterne (je Bild eigene, nie im Mondhof)
    for i in range(int(b.w * .32)):
        x, y = int(zufall(i, sterne_seed, 1) * b.w), int(zufall(i, sterne_seed, 2) ** 1.5 * 30)
        if mond and math.hypot(x - mond[0], y - mond[1]) < mond[2] + 9: continue
        z = zufall(i, sterne_seed, 3)
        b.set(x, y, '#e5edfa' if z < .12 else '#9aa3b6' if z < .4 else '#405f8c')
    # ferner Wald und Ruinenkamm
    for x in range(b.w):
        wx = x + wx0
        h = fernhoehe(wx); top = HOR - int(round(h))
        for y in range(top, HOR):
            lit = (y == top and fernhoehe(wx - 1) < h - .3) or (y == top and zufall(wx % T, 5) < .35)
            b.mal(x, y, FERN, .34 + (.3 if lit else 0) + (.12 if y == top else 0) - (y - top) * .02, hart=.9)
    # Terrassenmauer HOR..HOF: Quader 8 breit, Lagen versetzt
    for y in range(HOR, HOF):
        for x in range(b.w):
            wx = (x + wx0) % T; lage = (y - HOR) // 3
            fx = (wx + (4 if lage % 2 else 0)) % 8
            L = .50 + (zufall((wx + (4 if lage % 2 else 0)) // 8, lage, 21) - .5) * .16 - (y - HOR) * .035
            if y == HOR: L += .22
            elif (y - HOR) % 3 == 0: L += .07
            if fx == 0: L += .06
            if fx == 7 or (y - HOR) % 3 == 2: L -= .16
            b.mal(x, y, HINTEN, L)
    # Hof: Plattenreihen, nach vorn groesser; unregelmaessige Platten, einzelne gebrochen oder herausgehoben
    for ri in range(len(REIHEN) - 1):
        y0, pw = REIHEN[ri]; y1 = REIHEN[ri + 1][0]
        fugen = plattenfugen(ri, pw)
        for x in range(b.w):
            wx = x + wx0; m = wx % T
            k = max(i for i, f in enumerate(fugen) if f <= m); f0 = fugen[k]; f1 = fugen[k + 1] if k + 1 < len(fugen) else T
            start = wx - (m - f0)                                    # Weltspalte, in der die Platte beginnt
            rand_nah = (start - wx0 < 2) or (start - wx0 + (f1 - f0) > b.w - 2) or weg_fn is None
            kenn = f0 if rand_nah else start
            ton = zufall(kenn, ri, 31); art = zufall(kenn, ri, 32)
            mx = start - wx0 + (f1 - f0) / 2.0
            for y in range(y0, y1):
                L = .40 + (ton - .5) * .22 + ri * .008
                if weg_fn: L += weg_fn(mx, (y0 + y1) / 2.0)
                if art < .07 and not rand_nah: L -= .20                # herausgebrochene Platte: dunkle Mulde
                if y == y0: L = .14
                elif m == f0: L = .14
                else:
                    if y == y0 + 1: L += .15                           # Lichtkante oben
                    if m == f0 + 1: L += .09                           # Lichtkante links
                    if m == f1 - 1 or y == y1 - 1: L -= .08
                    if .07 <= art < .2 and not rand_nah and (y1 - y0) > 4:      # Sprung quer durch die Platte
                        if (m - f0) == int((f1 - f0) * (.3 + art * 2)) + (y - y0) // 2: L -= .2
                b.mal(x, y, BODEN, L, hart=.6)
    for x in range(b.w):                                   # Schlagschatten der Mauer auf dem Hof
        b.mal(x, HOF, BODEN, .06); b.mal(x, HOF + 1, BODEN, .22)

def plattenfugen(ri, pw):
    """Fugenlagen einer Plattenreihe in [0, T): wechselnde Breiten, zusammen genau T (die Kachel wiederholt sich nahtlos)."""
    fugen, x, i = [], (ri * 5) % 7, 0
    erste = x
    while x < T + erste - pw // 2:
        fugen.append(x % T); x += max(5, int(round(pw * (.7, 1.0, 1.0, 1.35, 1.6)[int(zufall(ri, i, 51) * 5)]))); i += 1
    return sorted(set(fugen)) if 0 in set(fugen) else sorted(set(fugen) | {0})

def schlagschatten(b, x0, x1, y0, laenge, schraeg=.8):
    """Schatten eines Koerpers auf dem Hof, faellt nach rechts unten und laeuft im Raster aus."""
    for dy in range(laenge):
        deck = 1.0 - (dy / float(laenge)) ** 1.3
        for x in range(x0 + int(dy * schraeg), x1 + int(dy * schraeg)):
            c = b.get(x, y0 + dy)
            if c not in BODEN: continue
            if deck * .95 > bayer(x + b.bx, y0 + dy): b.set(x, y0 + dy, BODEN[0] if BODEN.index(c) <= 2 else BODEN[1])

def bodenmoos(b, seed, n, xbereich, ybereich=(HOF + 2, 99), mitte_frei=None):
    """Moos und Gras in den Fugen des Hofs."""
    for i in range(n):
        x = xbereich[0] + int(zufall(i, seed, 1) * (xbereich[1] - xbereich[0]))
        y = ybereich[0] + int(zufall(i, seed, 2) * (ybereich[1] - ybereich[0]))
        if mitte_frei and mitte_frei(x, y) and zufall(i, seed, 8) < .8: continue
        for k in range(1 + int(zufall(i, seed, 3) * 4)):
            xx, yy = x + k - 1, y - (1 if zufall(i, k, seed) < .3 else 0)
            b.mal(xx, yy, MOOS, .28 + zufall(i, k, 4) * .34, hart=.9)


# ── Ahnenkoloss (sitzend, frontal) ────────────────────────────────────────────
GESICHT = [            # 10x10: H hell, M mittel, S Schatten, D dunkel, E Auge (Jade), n Nase hell, m Nase dunkel
    'HHHHHHHMMM',
    'HHHHHHMMMS',
    'SSSSnmSSSS',
    'DEEDnmDEED',
    'MMMMnmMSSS',
    'HMMMnmMMSS',
    'HMMnnmmMSS',
    'MMDDDDDDSS',
    'MHMMMMMMSS',
    '.MMMMMSSS.',
]
def koloss(b, runen, cx, yb, seed, gruppe, ruine=False):
    r = BEIN
    def stein(x0, y0, x1, y1, base, **kw): block(b, x0, y0, x1, y1, r, base, seed=seed + x0 + y0, **kw)
    # Sockel mit Gesims
    stein(cx - 17, yb - 7, cx + 17, yb, .50, amp=.24)
    stein(cx - 18, yb - 9, cx + 18, yb - 7, .68, amp=.14)
    # Thron: Wangen, Front (dunkel zwischen den Beinen), Lehne hinter den Schultern
    stein(cx - 15, yb - 30, cx - 11, yb - 9, .50)
    stein(cx + 11, yb - 30, cx + 15, yb - 9, .30)
    stein(cx - 11, yb - 20, cx + 11, yb - 9, .16, kante=.2, amp=.06)
    stein(cx - 12, yb - 44, cx + 12, yb - 25, .30, kante=.5)
    # Fuesse, Schienbeine
    for sx, hell in ((-10, .66), (4, .52)):
        for x in range(cx + sx, cx + sx + 6):
            u = (x - cx - sx + .5) / 6
            for y in range(yb - 20, yb - 11):
                b.mal(x, y, r, hell + .24 * math.cos(math.pi * (u - .28)) - .08 + (rauschen(x, y, 2.6, seed) - .5) * .12)
        stein(cx + sx - 1, yb - 11, cx + sx + 7, yb - 9, hell + .06, amp=.16)
    # Schoss / Knie (Oberseite faengt das Licht, Vorderkante im Schatten)
    stein(cx - 12, yb - 25, cx + 12, yb - 20, .62, amp=.20)
    for x in range(cx - 12, cx + 12):
        b.mal(x, yb - 25, r, .96 - (x - cx + 12) * .012); b.mal(x, yb - 24, r, .82 - (x - cx + 12) * .012)
        b.mal(x, yb - 20, r, .20 - (x - cx) * .004)
    for x in (cx - 4, cx - 3, cx + 2, cx + 3): b.mal(x, yb - 22, r, .36); b.mal(x, yb - 21, r, .30)
    # Rumpf
    stein(cx - 8, yb - 39, cx + 8, yb - 25, .62, amp=.30)
    for y in range(yb - 38, yb - 25): b.mal(cx - 9, y, r, .22); b.mal(cx + 8, y, r, .14)
    # Arme (Schultern rund), Haende auf den Knien
    arm_l = not ruine
    if arm_l:
        stein(cx - 13, yb - 38, cx - 9, yb - 26, .70, amp=.22)
        b.set(cx - 13, yb - 38, None)
        stein(cx - 13, yb - 28, cx - 7, yb - 25, .84, amp=.1)
    else:                                              # abgebrochener Arm: Stumpf mit heller Bruchflaeche
        stein(cx - 13, yb - 38, cx - 9, yb - 33, .64)
        b.set(cx - 13, yb - 38, None); b.set(cx - 13, yb - 34, None); b.set(cx - 12, yb - 34, None)
        b.mal(cx - 11, yb - 34, r, .95); b.mal(cx - 10, yb - 34, r, .86)
    stein(cx + 9, yb - 38, cx + 13, yb - 26, .46, amp=.22)
    b.set(cx + 12, yb - 38, None)
    stein(cx + 7, yb - 28, cx + 13, yb - 25, .58, amp=.1)
    # Brustkragen aus altem Gold (breiter Bogen) mit Jadestein
    for i, x in enumerate(range(cx - 7, cx + 7)):
        a = abs(x - cx + .5)
        yy = yb - 38 + (0 if a > 5 else 1 if a > 3 else 2)
        b.mal(x, yy, GOLD, .82 - i * .04, hart=.8); b.mal(x, yy + 1, GOLD, .56 - i * .03, hart=.8)
        if a < 5: b.mal(x, yy + 2, GOLD, .26, hart=.8)
    for (x, y) in ((cx - 1, yb - 35), (cx, yb - 35), (cx - 1, yb - 34), (cx, yb - 34)): b.set(x, y, '#29663f'); runen.append((x, y, gruppe))
    # Guertel und Schurz
    for x in range(cx - 8, cx + 8): b.mal(x, yb - 27, GOLD, .62 - (x - cx + 8) * .03, hart=.8); b.mal(x, yb - 26, GOLD, .30, hart=.8)
    # Hals, Kopftuch, Kopf
    stein(cx - 3, yb - 41, cx + 3, yb - 39, .30, kante=.2)
    stein(cx - 8, yb - 50, cx - 5, yb - 39, .60)
    stein(cx + 5, yb - 50, cx + 8, yb - 39, .36)
    for y in range(yb - 49, yb - 39, 2):                   # Streifen im Kopftuch
        for x in (cx - 8, cx - 7, cx - 6, cx + 5, cx + 6, cx + 7):
            if b.get(x, y): b.mal(x, y, r, .34 if x < cx else .18)
    ton = {'H': .86, 'M': .70, 'S': .52, 'D': .22, 'n': .97, 'm': .40}
    for j, z in enumerate(GESICHT):
        for i, ch in enumerate(z):
            x, y = cx - 5 + i, yb - 51 + j
            if ch == '.': continue
            if ch == 'E': b.set(x, y, '#1a4128'); runen.append((x, y, gruppe)); continue
            b.mal(x, y, r, ton[ch] + (rauschen(x, y, 2.2, seed) - .5) * .08)
    # Krone: Trapez mit Goldreif und Jadestein
    for j, y in enumerate(range(yb - 58, yb - 52)):
        halb = 4 + (j + 1) // 2
        for x in range(cx - halb, cx + halb):
            if ruine and x > cx + 1 and j < 4 - (x - cx - 2): continue           # Ecke weggebrochen
            L = .70 - (x - cx) * .045 - j * .01 + (.16 if j == 0 or (ruine and b.get(x, y - 1) is None) else 0)
            if x == cx + halb - 1: L -= .14
            if x == cx - halb: L += .08
            b.mal(x, y, r, L)
    for x in range(cx - 7, cx + 7): b.mal(x, yb - 52, GOLD, .80 - (x - cx + 7) * .045, hart=.8)
    for (x, y) in ((cx - 1, yb - 56), (cx, yb - 56), (cx - 1, yb - 55), (cx, yb - 55)): b.set(x, y, '#29663f'); runen.append((x, y, gruppe))
    # Schlagschatten: Kinn auf der Brust, Gesims auf dem Sockel
    for x in range(cx - 5, cx + 6):
        if b.get(x, yb - 39) and b.get(x, yb - 39) not in GOLD: b.mal(x, yb - 39, r, .32 - (x - cx) * .012)
    for x in range(cx - 17, cx + 17): b.mal(x, yb - 7, r, .26 - (x - cx) * .006)
    # Runen am Sockel
    for i, sx in enumerate((-14, -9, -4, 1, 6, 11)):
        rune(b, runen, cx + sx, yb - 5, RUNEN[(i + seed) % len(RUNEN)][:3], gruppe if i % 2 == 0 else ('b' if gruppe == 'a' else 'a'))
    # Verwitterung
    riss(b, cx + 3, yb - 38, 10 if ruine else 6, r, seed)
    riss(b, cx - 6, yb - 24, 4, r, seed + 1, dx=-1)
    riss(b, cx + 12, yb - 7, 6, r, seed + 4, dx=-1)
    if ruine:
        riss(b, cx - 2, yb - 58, 6, r, seed + 2)
        for x, y in ((cx + 16, yb - 7), (cx + 16, yb - 6), (cx + 15, yb - 7), (cx - 18, yb - 9), (cx + 17, yb - 9), (cx + 14, yb - 30), (cx + 14, yb - 29), (cx + 13, yb - 30)):
            b.set(x, y, None)
    else:
        for x, y in ((cx - 17, yb - 1), (cx + 17, yb - 9), (cx + 16, yb - 1), (cx - 15, yb - 30)): b.set(x, y, None)
    moos(b, cx - 13 if arm_l else cx - 8, cx - 8, yb - 38, seed + 3, dichte=.8 if ruine else .4, tief=2)
    moos(b, cx + 9, cx + 13, yb - 38, seed + 4, dichte=.9 if ruine else .6, tief=3 if ruine else 2)
    moos(b, cx - 18, cx + 18, yb - 9, seed + 5, dichte=.55 if ruine else .3, tief=2)
    moos(b, cx + 2, cx + 12, yb - 25, seed + 6, dichte=.6 if ruine else .3, tief=1)
    if ruine: moos(b, cx - 6, cx + 2, yb - 58, seed + 7, dichte=.7, tief=1)


def luecken_fuellen(b, grundbild):
    """Wo ein Baustein Pixel entfernt hat (None), wieder den Grund einsetzen."""
    for y in range(b.h):
        for x in range(b.w):
            if b.p[y][x] is None: b.p[y][x] = grundbild.p[y][x]


# ── Szene ───────────────────────────────────────────────────────────────────
MONDPOS = (84, 15, 13)

def mond(b):
    mx, my, mr = MONDPOS
    krater = [(-5, -3, 3.2), (3, 2, 4.0), (-2, 6, 2.4), (6, -6, 2.0), (-8, 3, 1.6), (1, -8, 1.5)]
    for y in range(my - mr - 1, my + mr + 2):
        for x in range(mx - mr - 1, mx + mr + 2):
            ex, ey = x + .5 - mx, y + .5 - my; d = math.hypot(ex, ey)
            if d > mr: continue
            L = .80 - (ex * .55 + ey * .75) / mr * .26 - (d / mr) ** 6 * .22
            for kx, ky, kr in krater:
                dk = math.hypot(ex - kx, ey - ky)
                if dk < kr: L -= .26 * (1 - (dk / kr) ** 2) + .05
                elif dk < kr + 1 and (ex - kx) + (ey - ky) > 0: L += .07          # beleuchteter Kraterrand rechts unten
            L += (rauschen(x, y, 2.3, 41) - .5) * .12
            b.mal(x, y, MOND, L, hart=.7)

def tor(b, runen):
    """Tor des Heiligtums auf der Terrasse: zwei Saeulen, Sturz mit Goldfries, gebrochener Giebel, Jademaske im Dunkel der Tueroeffnung."""
    r = BEIN; cx = 120
    # Rueckwand der Cella (dunkel), darin die Oeffnung
    block(b, 110, 15, 130, HOR, HINTEN, .30, seed=61, kante=.4)
    for y in range(17, HOR):
        for x in range(113, 127): b.set(x, y, '#08060c')
    for y in range(17, HOR): b.mal(112, y, r, .40); b.mal(127, y, r, .20)
    for x in range(112, 128): b.mal(x, 16, r, .44 - (x - 112) * .012)
    # Jademaske (Ahnengesicht) im Dunkel
    maske = ['..#####..', '.#######.', '#########', '#...#...#', '#########', '####.####', '###...###', '#.#####.#', '.#.....#.', '..#####..']
    for j, z in enumerate(maske):
        for i, ch in enumerate(z):
            if ch == '#':
                b.set(115 + i, 21 + j, '#1a4128'); runen.append((115 + i, 21 + j, 'a'))
    # Stufen im Inneren (zwei Lichtkanten)
    for x in range(113, 127): b.mal(x, 38, HINTEN, .34); b.mal(x, 39, HINTEN, .22)
    # Saeulen
    saeule(b, 104, 6, 16, HOR, r, .50, seed=62, kapitell=True)
    saeule(b, 130, 6, 16, HOR, r, .44, seed=63, kapitell=True)
    # Sturz mit Goldfries
    block(b, 101, 9, 139, 14, r, .60, amp=.22, seed=64)
    for x in range(103, 137):
        if (x - 103) % 4 < 2: b.mal(x, 11, GOLD, .70 - (x - 103) * .012, hart=.8)
        if (x - 103) % 4 == 0: b.mal(x, 12, GOLD, .36, hart=.8)
    for x in range(102, 138): b.mal(x, 14, r, .22 - (x - 102) * .003)           # Schatten unter dem Sturz
    # Giebel (rechts weggebrochen)
    for y in range(2, 9):
        halb = (y - 1) * 2.6
        for x in range(int(cx - halb), int(cx + halb) + 1):
            if x > 126 + (y - 2) * 1.2 + zufall(y, 66) * 2: continue
            L = .56 - (x - cx) * .010 + (rauschen(x, y, 2.5, 67) - .5) * .14
            if x == int(cx - halb) or (y == 2): L += .2
            if b.get(x + 1, y) is None and x > cx: L += .12
            b.mal(x, y, r, L)
    # Sonnenscheibe aus altem Gold im Giebelfeld
    for y in range(4, 9):
        for x in range(117, 123):
            ex, ey = x + .5 - 120, y + .5 - 6.5
            if ex * ex + ey * ey < 7.5: b.mal(x, y, GOLD, .74 - (ex * .6 + ey * .8) * .14, hart=.8)
    b.set(119, 6, '#29663f'); b.set(120, 6, '#29663f'); runen += [(119, 6, 'b'), (120, 6, 'b')]
    riss(b, 134, 9, 5, r, 68, dx=-1); riss(b, 107, 20, 7, r, 69)
    moos(b, 101, 118, 9, 70, dichte=.45, tief=2); moos(b, 128, 139, 9, 71, dichte=.7, tief=3)
    moos(b, 103, 111, 14, 72, dichte=.5, tief=1)

def treppe(b, runen):
    """Freitreppe von der Terrasse in den Hof, mit Wangenbloecken."""
    r = BEIN
    for i in range(6):
        y = HOR + i * 2; halb = 11 + i
        for x in range(120 - halb, 120 + halb):
            u = (x - 120 + halb) / (2 * halb)
            b.mal(x, y, r, .66 - u * .22 + (rauschen(x, y, 3, 81) - .5) * .12 - i * .012)        # Auftritt
            b.mal(x, y + 1, r, .34 - u * .14 - (.06 if i == 5 else 0))                              # Setzstufe im Schatten
    block(b, 99, HOR - 3, 104, HOR + 11, r, .52, seed=82); block(b, 136, HOR - 3, 141, HOR + 11, r, .42, seed=83)
    block(b, 98, HOR - 5, 105, HOR - 3, r, .68, seed=84, amp=.1); block(b, 135, HOR - 5, 142, HOR - 3, r, .56, seed=85, amp=.1)
    rune(b, runen, 100, HOR + 1, RUNEN[0], 'b'); rune(b, runen, 137, HOR + 1, RUNEN[3], 'a')
    for x in range(104, 136):                                                                     # Schatten der Treppe auf dem Hof
        b.mal(x + 2, HOR + 12, BODEN, .06)
    moos(b, 98, 105, HOR - 5, 86, dichte=.5, tief=1); moos(b, 135, 142, HOR - 5, 87, dichte=.7, tief=2)
    for (x, y) in ((110, HOR + 2), (111, HOR + 2), (127, HOR + 6), (128, HOR + 6), (129, HOR + 6), (114, HOR + 8), (124, HOR + 4), (107, HOR + 10), (108, HOR + 10)):
        b.mal(x, y, MOOS, .45 + zufall(x, y) * .3, hart=.9)

def bogen(b):
    """Eingestuerzter Bogen hinten rechts: die linke Saeule steht, der Bogenansatz ragt frei in den Himmel, Keilsteine liegen auf der Terrasse."""
    r = HINTEN
    saeule(b, 146, 6, 23, HOR, r, .64, seed=91, kapitell=True)
    for y in range(1, 24):
        for x in range(144, 172):
            ex, ey = x + .5 - 166, y + .5 - 22; d = math.hypot(ex, ey); w = math.degrees(math.atan2(-ey, -ex))
            if 13.5 <= d <= 18.6 and -3 <= w <= 62 + zufall(int(d), 92) * 12:
                L = .62 + (d - 16) * .045 - (w / 90) * .12 + (rauschen(x, y, 2.4, 93) - .5) * .14
                if d > 17.6: L += .18
                if d < 14.5: L -= .24
                if int(w / 13) != int((w + 3.0) / 13): L -= .20                   # Keilsteinfugen
                b.mal(x, y, r, L)
    saeule(b, 168, 5, 33, HOR, r, .50, seed=94, bruch=3)
    for (x0, y0, w, h, base) in ((155, 35, 6, 5, .56), (162, 37, 5, 3, .46), (154, 31, 4, 4, .50)):
        block(b, x0, y0, x0 + w, y0 + h, r, base, seed=95 + x0)
    moos(b, 145, 153, 21, 96, dichte=.6, tief=2); moos(b, 168, 173, 34, 97, dichte=.7, tief=2); moos(b, 155, 161, 35, 98, dichte=.5, tief=1)

def kolonnade_links(b):
    r = HINTEN
    saeule(b, 12, 5, 15, HOR, r, .60, seed=101, kapitell=True)
    saeule(b, 23, 5, 15, HOR, r, .54, seed=102, kapitell=True)
    block(b, 9, 9, 31, 13, r, .58, seed=103, amp=.2,
          weg=lambda x, y: x > 27 + (y - 9) * .8 + zufall(y, 104))
    for x in range(10, 28): b.mal(x, 13, r, .2)
    saeule(b, 66, 5, 30, HOR, r, .56, seed=105, bruch=3)
    saeule(b, 91, 4, 34, HOR, r, .48, seed=106, bruch=2)
    moos(b, 9, 30, 9, 107, dichte=.6, tief=2); moos(b, 66, 71, 31, 108, dichte=.6, tief=1)

def kolonnade_rechts(b):
    r = HINTEN
    saeule(b, 214, 5, 20, HOR, r, .56, seed=111, bruch=3)
    saeule(b, 224, 5, 11, HOR, r, .52, seed=112, kapitell=True)
    saeule(b, 234, 4, 27, HOR, r, .46, seed=113, bruch=2)
    moos(b, 214, 219, 21, 115, dichte=.7, tief=2); moos(b, 223, 230, 9, 116, dichte=.6, tief=2)

def bodenkreis(b, runen):
    """Eingelegter Runenkreis im Hof (sehr leise; Glut nur an acht Zeichen)."""
    cx, cy, rx, ry = 120, 75, 37, 10.5
    for i in range(720):
        a = i / 720 * 2 * math.pi
        for k, (fx, fy) in enumerate(((1, 1), (.86, .82))):
            x, y = int(round(cx + math.cos(a) * rx * fx - .5)), int(round(cy + math.sin(a) * ry * fy - .5))
            if b.get(x, y) in (BODEN[0],): continue
            if k == 0 or (x + y) % 2 == 0: b.set(x, y, '#0f2412' if (x + y * 3) % 5 else '#1a4128')
    for i in range(8):
        a = (i + .5) / 8 * 2 * math.pi
        x, y = int(round(cx + math.cos(a) * rx * .93 - 1)), int(round(cy + math.sin(a) * ry * .91 - 1))
        rune(b, runen, x, y, [z[:3] for z in RUNEN[i % len(RUNEN)][:3]], 'b' if i % 2 else 'a', dunkel='#1a4128')

def trommel(b, x0, y0, runen):
    """Gestuerzte Saeulentrommel im Vordergrund links: liegender Zylinder (26x11) mit runder Stirnflaeche."""
    r = BEIN; hh = 11
    for y in range(y0, y0 + hh):
        v = (y - y0 + .5) / hh
        for x in range(x0 + 4, x0 + 26):
            if x == x0 + 25 and y in (y0, y0 + hh - 1): continue
            L = .50 + .30 * math.cos(math.pi * (v - .22)) - .08 + (rauschen(x, y, 2.6, 121) - .5) * .14 - (x - x0) * .007
            if (x - x0) % 8 == 2: L -= .16
            if (x - x0) % 8 == 3: L += .05
            if (y - y0) % 2 == 1: L -= .035
            b.mal(x, y, r, L)
    for y in range(y0, y0 + hh):
        for x in range(x0, x0 + 8):
            ex, ey = (x + .5 - x0 - 4) / 4.0, (y + .5 - y0 - hh / 2.0) / (hh / 2.0)
            d = ex * ex + ey * ey
            if d <= 1.02: b.mal(x, y, r, .74 - ex * .10 - ey * .16 - (.24 if d > .60 else 0) - (.16 if d < .16 else 0))
    for x in range(x0 + 1, x0 + 28): b.mal(x, y0 + hh, BODEN, .04)
    rune(b, runen, x0 + 13, y0 + 3, RUNEN[4], 'a'); rune(b, runen, x0 + 20, y0 + 3, RUNEN[1], 'b')
    riss(b, x0 + 17, y0, 7, r, 123)
    moos(b, x0 + 5, x0 + 25, y0, 122, dichte=.55, tief=2)

def gesicht(b, runen, x0, y0):
    """Halb versunkener Kolossalkopf im Vordergrund rechts (34 breit): Stirnreif aus Gold, Brauen, Jadeaugen, Nase; Kinn und Mund stecken im Boden."""
    r = BEIN; w, h = 34, 23; cx = x0 + w // 2
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            u, v = (x + .5 - x0) / w, (y + .5 - y0) / h
            ex, ey = (u - .5) * 2, (v - .55) / .55
            if v < .55 and ex * ex + ey * ey > 1.0: continue
            L = .66 - ex * .22 - (v - .4) * .12 + (rauschen(x, y, 3.4, 131) - .5) * .14
            if v < .55 and ex * ex + ey * ey > .78 and ex < .25: L += .16
            if ex > .82: L -= .20
            elif ex > .6: L -= .08
            if ex < -.9: L += .08
            b.mal(x, y, r, L)
    for x in range(cx - 13, cx + 13):                              # Stirnreif
        b.mal(x, y0 + 5, GOLD, .86 - (x - cx + 13) * .022, hart=.8); b.mal(x, y0 + 6, GOLD, .58 - (x - cx + 13) * .016, hart=.8)
        b.mal(x, y0 + 7, r, .30 - (x - cx) * .005)
    for (x, y) in ((cx - 1, y0 + 5), (cx, y0 + 5), (cx - 1, y0 + 6), (cx, y0 + 6)): b.set(x, y, '#29663f'); runen.append((x, y, 'a'))
    for sx in (-13, 4):                                            # Brauen, Augenhoehlen, Jadeaugen, Wangenlicht
        for x in range(cx + sx, cx + sx + 9):
            b.mal(x, y0 + 10, r, .90 - (x - x0) * .010); b.mal(x, y0 + 11, r, .34 - (.08 if sx > 0 else 0))
            for y in (y0 + 12, y0 + 13, y0 + 14):
                if y == y0 + 14 and x in (cx + sx, cx + sx + 8): continue
                if x in (cx + sx, cx + sx + 8) and y == y0 + 12: b.mal(x, y, r, .40); continue
                b.set(x, y, '#12101f')
            b.mal(x, y0 + 15, r, .86 - (x - x0) * .010)
        for y in (y0 + 12, y0 + 13):
            for x in range(cx + sx + 2, cx + sx + 7): b.set(x, y, '#1a4128'); runen.append((x, y, 'b'))
    for y in range(y0 + 9, y0 + 20):                               # Nase
        b.mal(cx - 3, y, r, .70); b.mal(cx - 2, y, r, .96); b.mal(cx - 1, y, r, .88); b.mal(cx, y, r, .66); b.mal(cx + 1, y, r, .36); b.mal(cx + 2, y, r, .26)
    for (x, L) in ((cx - 4, .72), (cx - 3, .92), (cx + 2, .40), (cx + 3, .22)): b.mal(x, y0 + 18, r, L); b.mal(x, y0 + 19, r, L - .08)
    for x in range(cx - 4, cx + 4): b.mal(x, y0 + 20, r, .20)
    riss(b, x0 + 24, y0 + 1, 14, r, 132, dx=-1); riss(b, x0 + 7, y0 + 8, 6, r, 133)
    for (x, y) in ((x0 + w - 1, y0 + 9), (x0 + w - 1, y0 + 10), (x0 + w - 2, y0 + 8), (x0 + w - 1, y0 + 8), (x0, y0 + 14), (x0 + 12, y0), (x0 + 13, y0)): b.set(x, y, None)
    moos(b, x0 + 5, x0 + w - 4, y0 + 2, 134, dichte=.4, tief=2)
    moos(b, x0 + 18, x0 + w - 3, y0 + 4, 135, dichte=.6, tief=2)
    for x in range(x0 - 3, x0 + w + 4):                            # Erdkante und Gras vor dem Kopf
        hgt = 1 + int(zufall(x, 136) * 3.4)
        for k in range(hgt):
            b.mal(x, y0 + h - 1 - k, MOOS, .16 + zufall(x, k, 137) * .40 + k * .07, hart=.9)
        b.mal(x, y0 + h, BODEN, .05)

def wurzeln(b):
    """Wurzelwerk und Farn in der linken unteren Ecke."""
    strang(b, [(12, 101, 1.3), (20, 95, 1.2), (27, 93, 1.0), (33, 96, .8), (38, 100, .6)], 2.1, WURZ, base=.40)
    strang(b, [(8, 90, 1.0), (15, 93, .9), (22, 99, .8), (24, 101, .7)], 1.9, WURZ, base=.34)
    strang(b, [(58, 101, .9), (63, 97, .8), (70, 96, .6), (76, 98, .4)], 1.6, WURZ, base=.36)
    for (fx, fy, n, ri) in ((17, 91, 9, -1), (22, 92, 8, 1), (19, 90, 7, 1), (66, 96, 6, 1), (12, 92, 7, -1), (62, 96, 5, -1)):
        for t in range(n):                                    # Farnwedel: Bogen mit Fiederblaettchen
            x = fx + ri * t; y = fy - int(round(math.sin(t / n * math.pi * .75) * (n * .62)))
            b.mal(x, y, MOOS, .50 - (.18 if ri > 0 else 0) + t * .02, hart=.9)
            if t % 2 == 1:
                b.mal(x, y - 1, MOOS, .78 - (.2 if ri > 0 else 0), hart=.9); b.mal(x, y + 1, MOOS, .30, hart=.9)

def wolken(b):
    """Duenne Wolkenschleier im Himmel (Raster, nie am Rand der Szene: die Kachel traegt keine)."""
    for (cx, cy, rx, ry, hell) in ((150, 9, 26, 2.2, .0), (196, 15, 22, 1.8, .0), (44, 6, 20, 1.6, .1), (112, 22, 16, 1.4, .25), (60, 24, 12, 1.3, .3), (214, 5, 14, 1.5, 0)):
        for y in range(int(cy - ry - 2), int(cy + ry + 3)):
            for x in range(int(cx - rx), int(cx + rx) + 1):
                ex, ey = (x + .5 - cx) / rx, (y + .5 - cy - math.sin(x * .35) * .7) / ry
                d = 1 - (ex * ex + ey * ey)
                if d <= 0 or b.get(x, y) not in HIMMEL: continue
                if d * .8 > bayer(x + b.bx, y):
                    i = HIMMEL.index(b.get(x, y)); b.set(x, y, HIMMEL[min(len(HIMMEL) - 1, i + (2 if (hell > .2 and ey < 0) else 1))])

def ranken_szene():
    """Zwei Ranken-Ebenen (a: links/Tor, b: rechts/Bogen), je drei Bilder."""
    a = [Bild(W, H) for _ in range(3)]; bb = [Bild(W, H) for _ in range(3)]
    for (x, y, n, s) in ((11, 13, 12, 1), (15, 14, 8, 2), (20, 13, 16, 3), (26, 12, 9, 4), (29, 11, 13, 5),
                         (102, 14, 9, 6), (112, 15, 6, 7), (36, 27, 7, 8), (60, 27, 10, 9)):
        ranke(a, x, y, n, s)
    for (x, y, n, s) in ((137, 13, 11, 11), (131, 9, 5, 12), (153, 11, 7, 13), (161, 6, 6, 15),
                         (206, 27, 11, 17), (183, 27, 7, 18), (226, 11, 12, 19), (126, 14, 5, 21), (216, 22, 7, 22)):
        ranke(bb, x, y, n, s)
    return a, bb

def stapeln(frames, name):
    """Bilder senkrecht in eine Datei."""
    g = Bild(frames[0].w, frames[0].h * len(frames))
    for i, f in enumerate(frames):
        for y in range(f.h): g.p[i * f.h + y] = list(f.p[y])
    return g.speichern(name)

def glut(runen, gruppe, w, h, basis):
    """Zwei Glut-Bilder zu einer Runengruppe: mittel (Jade), hell (weisser Kern, Raster-Hof auf den Nachbarn)."""
    mittel, hell = Bild(w, h), Bild(w, h)
    pix = {(x, y) for (x, y, g) in runen if g == gruppe}
    for (x, y) in pix:
        dunkel = basis.get(x, y) == '#1a4128'
        mittel.set(x, y, '#3b9159' if dunkel else '#5bbd7e')
    for (x, y) in pix:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1), (2, 0), (-2, 0), (0, 2), (0, -2)):
            q = (x + dx, y + dy)
            if q in pix or not (0 <= q[0] < w and 0 <= q[1] < h): continue
            nah = abs(dx) + abs(dy) == 1
            if nah and (q[0] + q[1]) % 2 == 0: hell.set(q[0], q[1], '#29663f')
            elif not nah and bayer(q[0], q[1]) < .22: hell.set(q[0], q[1], '#1a4128')
            if nah and (q[0] + q[1]) % 2 == 1 and bayer(q[0], q[1]) < .3: mittel.set(q[0], q[1], '#1a4128')
    for (x, y) in pix:
        dunkel = basis.get(x, y) == '#1a4128'
        hell.set(x, y, '#5bbd7e' if dunkel else ('#b3f9cf' if (x + y) % 2 == 0 else '#92d3a9'))
    return mittel, hell

def nebeneinander(frames, name):
    g = Bild(sum(f.w for f in frames), frames[0].h); x0 = 0
    for f in frames:
        for y in range(f.h):
            for x in range(f.w): g.p[y][x0 + x] = f.p[y][x]
        x0 += f.w
    return g.speichern(name)


def weg(mx, my):
    """Prozessionsweg: hellere Platten vom Fuss der Treppe nach vorn, wird zum Betrachter hin breiter."""
    halb = 13 + (my - HOF) * .42
    return .10 if abs(mx - 120) < halb else .04 if abs(mx - 120) < halb + 10 else 0

def szene():
    b = Bild(W, H, bx=VERSATZ)
    runen = []
    grund(b, VERSATZ, mond=MONDPOS, sterne_seed=5, weg_fn=weg)          # Weltspalte = x + VERSATZ
    wolken(b); mond(b)
    kolonnade_links(b); kolonnade_rechts(b); bogen(b)
    tor(b, runen); treppe(b, runen)
    bodenkreis(b, runen)
    bodenmoos(b, 7, 170, (0, W), mitte_frei=lambda x, y: 66 < x < 174)
    for cx in (46, 194): schlagschatten(b, cx - 16, cx + 19, 64, 13)
    schlagschatten(b, 100, 143, HOR + 12, 5)
    koloss(b, runen, 46, 64, 3, 'a')
    koloss(b, runen, 194, 64, 9, 'b', ruine=True)
    for cx in (46, 194):
        for x in range(cx - 16, cx + 20): b.mal(x, 64, BODEN, .04)
    schlagschatten(b, 32, 60, 95, 5); trommel(b, 30, 84, runen)
    wurzeln(b)
    schlagschatten(b, 176, 213, 96, 4); gesicht(b, runen, 176, 74)
    return b, runen

def kachel():
    b = Bild(T, H, bx=0)
    runen = []
    grund(b, 0, sterne_seed=9)
    saeule(b, 28, 5, 19, HOR, HINTEN, .56, seed=201, bruch=3)
    saeule(b, 41, 5, 29, HOR, HINTEN, .48, seed=202, bruch=2)
    saeule(b, 84, 5, 14, HOR, HINTEN, .52, seed=203, kapitell=True)
    moos(b, 28, 33, 20, 204, dichte=.7, tief=2); moos(b, 83, 90, 12, 205, dichte=.6, tief=2)
    # Stele mit Rune im Hof
    block(b, 55, 50, 63, 66, BEIN, .50, seed=206); block(b, 54, 66, 64, 69, BEIN, .44, seed=207)
    for x in range(56, 62): b.set(x, 49, rampe(BEIN, .66 - (x - 56) * .04, x, 49))
    rune(b, runen, 58, 53, RUNEN[2], 'a'); rune(b, runen, 58, 59, RUNEN[5], 'a')
    for x in range(54, 68): b.mal(x, 69, BODEN, .05)
    moos(b, 55, 63, 50, 208, dichte=.5, tief=2)
    bodenmoos(b, 17, 60, (0, T))
    return b, runen


# ── bewegte Kleinteile ────────────────────────────────────────────────────────
IRRLICHT = [            # 9x9 je Bild: K Kern, h hell, m mittel, d dunkel
    ['.........', '.........', '.........', '...dhd...', '...hKh...', '...dhd...', '.........', '.........', '.........'],
    ['.........', '.........', '...dm....', '...mhmd..', '..mhKhm..', '..dmhm...', '....md...', '.........', '.........'],
    ['....d....', '....m....', '..d.h.d..', '...mhm...', 'dmhhKhhmd', '...mhm...', '..d.h.d..', '....m....', '....d....'],
]
def irrlicht():
    """Irrlichter 9x9, drei Bilder (Glimmen, Schein, Funkelstern), Zeile 0 Jade, Zeile 1 Altgold."""
    farben = [{'K': '#ffffff', 'h': '#b3f9cf', 'm': '#5bbd7e', 'd': '#29663f'}, {'K': '#fff8e8', 'h': '#fbe181', 'm': '#c79e05', 'd': '#8b5b04'}]
    g = Bild(27, 18)
    for z, f in enumerate(farben):
        for n, bild in enumerate(IRRLICHT):
            for y, zeile in enumerate(bild):
                for x, ch in enumerate(zeile):
                    if ch != '.': g.set(n * 9 + x, z * 9 + y, f[ch])
    g.speichern('irrlicht.png'); return g

AHNE = [                # 15x26: # Umriss, o Leib, g Goldreif, e Augen
    '.....#####.....',
    '....#ooooo#....',
    '....ggggggg....',
    '...##ooooo##...',
    '...#o#ooo#o#...',
    '...#o#eoe#o#...',
    '...#o#ooo#o#...',
    '...#oo###oo#...',
    '..###ooooo###..',
    '.#ooo#ooo#ooo#.',
    '.#oo#ooooo#oo#.',
    '.#oo#ooooo#oo#.',
    '.#oo#ooooo#oo#.',
    '.#o##ooooo##o#.',
    '..##ooooooo##..',
    '...#ooooooo#...',
    '...#ooooooo#...',
    '...#ooooooo#...',
    '....#ooooo#....',
    '....#ooooo#....',
    '....#oooo#.....',
    '.....#ooo#.....',
    '.....#oo#......',
    '......#o#......',
    '......##.......',
    '.......#.......',
]
def ahne():
    """Ahnenerscheinung 15x26 in sieben Bildern: die Rasterdichte steigt und faellt (Umriss dichter als der Leib), nach unten duenner."""
    dichten = [.14, .34, .58, .84, .66, .40, .18]
    g = Bild(15 * len(dichten), 26)
    for f, dch in enumerate(dichten):
        for y, zeile in enumerate(AHNE):
            for x, ch in enumerate(zeile):
                if ch == '.': continue
                unten = kl(1.15 - (y / 25.0) ** 2.2 * .75)
                d = dch * unten * (1.45 if ch in '#g' else .62)
                if ch == 'e': d = dch * 1.6
                if bayer(x + f * 2, y + f) >= d: continue
                if ch == '#': c = '#92d3a9' if x < 7 else '#5bbd7e'
                elif ch == 'g': c = '#fbe181' if x < 8 else '#c79e05'
                elif ch == 'e': c = '#ffffff'
                else: c = '#b3f9cf' if x < 8 else '#92d3a9'
                g.set(f * 15 + x, y, c)
    g.speichern('ahne.png'); return g

def nebel():
    g = Bild(128, 12)
    for y in range(12):
        for x in range(128):
            a = 2 * math.pi * x / 128
            d = (.5 + .5 * math.sin(a * 2 + 1.3 + y * .22)) * (.5 + .5 * math.sin(a * 5 - y * .5 + .4)) * .9 + .25 * (.5 + .5 * math.sin(a * 3 + 2))
            d *= math.sin(math.pi * (y + .5) / 12) ** 1.2
            if d * .62 > bayer(x, y): g.set(x, y, '#405f8c' if d > .62 and (x + y) % 2 == 0 else '#2d4362')
    g.speichern('nebel.png'); return g


def main():
    b, runen = szene()
    luecken_fuellen(b, (lambda g: (grund(g, VERSATZ, mond=MONDPOS, sterne_seed=5, weg_fn=weg), g)[1])(Bild(W, H, bx=VERSATZ)))
    s_im = b.speichern('szene.png')
    k, krunen = kachel()
    k_im = k.speichern('rand.png')
    ra, rb = ranken_szene()
    ra_im = stapeln(ra, 'ranken-a.png'); rb_im = stapeln(rb, 'ranken-b.png')
    ga = nebeneinander(glut(runen, 'a', W, H, b), 'runen-a.png'); gb = nebeneinander(glut(runen, 'b', W, H, b), 'runen-b.png')
    gk = stapeln(glut(krunen, 'a', T, H, k), 'rand-runen.png')
    irrlicht(); ahne(); nebel()
    if len(sys.argv) > 1:                                             # Vorschau: Szene mit Kacheln links/rechts, Ranken und heller Glut, vierfach
        ziel = sys.argv[1]; os.makedirs(ziel, exist_ok=True)
        for n, (gx, rf) in enumerate(((None, 0), (0, 1), (1, 2))):
            v = Image.new('RGBA', (W + 2 * T, H), (0, 0, 0, 255))
            v.paste(k_im, (0, 0)); v.paste(k_im, (W + T, 0)); v.paste(s_im, (T, 0))
            v.alpha_composite(ra_im.crop((0, rf * H, W, rf * H + H)), (T, 0)); v.alpha_composite(rb_im.crop((0, rf * H, W, rf * H + H)), (T, 0))
            if gx is not None:
                v.alpha_composite(ga.crop((gx * W, 0, gx * W + W, H)), (T, 0)); v.alpha_composite(gb.crop((gx * W, 0, gx * W + W, H)), (T, 0))
                v.alpha_composite(gk.crop((0, gx * H, T, gx * H + H)), (0, 0)); v.alpha_composite(gk.crop((0, gx * H, T, gx * H + H)), (W + T, 0))
            v.resize((v.width * 4, v.height * 4), Image.NEAREST).save(os.path.join(ziel, 'vorschau%d.png' % n))
    print('Ancestral Ruins gebacken nach', os.path.relpath(ZIEL, WURZEL))

if __name__ == '__main__':
    main()
