# -*- coding: utf-8 -*-
"""Kampagnen-Kampffelder (Pixel Academy): Boden-Kacheln für Duelle der Kampagne backen.

Aufruf:  python3 scripts/kampffelder/kampagne.py
Schreibt je Feld nach public/bf/<id>/: bg.png (192×100, nahtlos in x und y), edge_l.png (30×100, Randstück am linken Brettrand,
u = 0 ganz außen; rechts gespiegelt), meta.json (Ambient wie bei den neutralen Feldern) und bei Bedarf Puls-Masken (<src>-lit/-half.png).
Format und Darstellung: public/app-fx-55.jsx (Kopfkommentar). Alle Farben werden auf die 256-Farben-Palette (data/palette.json) gerastet.

Felder:  schiffsdeck (Fähre), dueltisch (Spieltisch mit Matte), stranddecke (Picknickdecke im Sand), holoarena (Duell-Arena/Dome),
         bettdecke (Patchwork-Decke auf dem Zimmerboden), rasen (Picknickrasen auf dem Campus).
Die Zuordnung Szenenbild → Feld steht in academy/src/game-bridge.js (`ARENA_FUER_BG`).
"""
import json
import math
import os
from PIL import Image

WURZEL = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TW, TH, EW = 192, 100, 30
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


# ── Palette ─────────────────────────────────────────────────────────────────────────────────────────────────────────
def _lab(rgb):
    def f(c):
        c /= 255.0
        return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92
    r, g, b = (f(float(v)) for v in rgb)
    x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047
    y = r * 0.2126 + g * 0.7152 + b * 0.0722
    z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883
    g3 = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    fx, fy, fz = g3(x), g3(y), g3(z)
    return (116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz))


with open(os.path.join(WURZEL, 'data', 'palette.json'), encoding='utf-8') as fh:
    PALETTE = [c['hex'].lower() for c in json.load(fh)['farben']]
PAL_LAB = [(h, _lab(tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)))) for h in PALETTE]
_snap_cache = {}


def snap(h):
    h = h.lower()
    if h not in _snap_cache:
        lab = _lab(tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)))
        _snap_cache[h] = min(PAL_LAB, key=lambda p: sum((a - b) ** 2 for a, b in zip(p[1], lab)))[0]
    return _snap_cache[h]


def rgba(h):
    h = snap(h)
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


def hsh(a, b, c=0):
    h = (a * 374761393 + b * 668265263 + c * 2147483647) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFFFF) / 4294967296.0


def bay(x, y):
    return (BAYER[y & 3][x & 3] + 0.5) / 16.0


class Bild:
    """Kachel mit Umbruch in x (und y), oder Randstück ohne Umbruch (wrap=False → außerhalb wird ignoriert)."""

    def __init__(self, w, h, wrap=True, grund=None):
        self.w, self.h, self.wrap = w, h, wrap
        self.px = [[grund] * w for _ in range(h)]

    def set(self, x, y, c):
        x, y = int(math.floor(x)), int(math.floor(y))
        if self.wrap:
            x %= self.w
            y %= self.h
        elif not (0 <= x < self.w and 0 <= y < self.h):
            return
        self.px[y][x] = c

    def get(self, x, y):
        if self.wrap:
            return self.px[int(y) % self.h][int(x) % self.w]
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.px[int(y)][int(x)]
        return None

    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1):
            for x in range(x0, x1):
                self.set(x, y, c)

    def ellipse(self, cx, cy, rx, ry, c, dicke=None):
        """Volle Ellipse (dicke=None) oder Ring der Dicke `dicke` (in Pixeln, innen gemessen)."""
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2
                if d <= 1.0:
                    if dicke is None:
                        self.set(x, y, c)
                    else:
                        di = ((x + 0.5 - cx) / max(0.5, rx - dicke)) ** 2 + ((y + 0.5 - cy) / max(0.5, ry - dicke)) ** 2
                        if di > 1.0:
                            self.set(x, y, c)

    def sprite(self, x0, y0, zeilen, farben):
        for j, z in enumerate(zeilen):
            for i, ch in enumerate(z):
                if ch in farben:
                    self.set(x0 + i, y0 + j, farben[ch])

    def speichern(self, pfad):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        p = im.load()
        for y in range(self.h):
            for x in range(self.w):
                c = self.px[y][x]
                if c:
                    p[x, y] = rgba(c)
        im.save(pfad)


def ring_punkte(bild, cx, cy, r, c, verschleiss=0.0, seed=1, dicke=1.0):
    """Gemalter Kreis (Pixelring), optional abgenutzt (Lücken nach Hash)."""
    for y in range(int(cy - r - 2), int(cy + r + 3)):
        for x in range(int(cx - r - 2), int(cx + r + 3)):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if r - dicke <= d < r and hsh(x, y, seed) >= verschleiss:
                bild.set(x, y, c)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  1) SCHIFFSDECK — Planken der Fähre, aufgemalter Duellkreis; Rand: Reling, Laterne, Rettungsring, Tauwerk, Poller
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def schiffsdeck():
    b = Bild(TW, TH)
    holz = ['#8a6b47', '#7d5f3e', '#96774f']
    dunkel, fuge, hell = '#5b4128', '#2e1f14', '#b0915f'
    for p in range(10):                                   # 10 Planken à 10 Zeilen: nahtlos in y
        y0 = p * 10
        stoss = (p * 37) % 64                            # Stoßfugen alle 64 px, je Planke versetzt
        for x in range(TW):
            seg = (x - stoss) // 64
            basis = holz[int(hsh(p, seg, 3) * 3)]
            for y in range(y0, y0 + 10):
                if y == y0 + 9:
                    b.set(x, y, fuge)
                    continue
                c = basis
                n = hsh(x // 3, y, p)                    # Maserung: kurze Läufe entlang x
                if n < 0.10:
                    c = dunkel
                elif n > 0.93:
                    c = hell
                if y == y0 and hsh(x, p, 9) > 0.5:
                    c = hell                             # Lichtkante oben
                b.set(x, y, c)
            if (x - stoss) % 64 == 0:                    # Stoßfuge + Nägel
                for y in range(y0, y0 + 9):
                    b.set(x, y, fuge)
                b.set(x - 2, y0 + 2, fuge); b.set(x - 2, y0 + 6, fuge)
                b.set(x + 2, y0 + 2, fuge); b.set(x + 2, y0 + 6, fuge)
        for k in range(3):                               # Astlöcher
            ax = int(hsh(p, k, 21) * TW)
            if hsh(p, k, 22) < 0.45:
                b.ellipse(ax, y0 + 4.5, 2.2, 1.6, dunkel)
                b.set(ax, y0 + 4, fuge)
    farbe, farbe2 = '#e2d8cb', '#c5b7a0'                  # Duellkreis in abgenutzter weißer Deckfarbe
    ring_punkte(b, 96, 50, 38, farbe, 0.22, 4, 2.0)
    ring_punkte(b, 96, 50, 33, farbe2, 0.35, 5, 1.0)
    for a in range(8):                                   # Peilstriche
        w = a * math.pi / 4
        for r in range(26, 31):
            x, y = 96 + math.cos(w) * r, 50 + math.sin(w) * r
            if hsh(int(x), int(y), 6) > 0.2:
                b.set(x, y, farbe)
    for x in range(91, 102):
        for y in range(45, 56):
            if abs(x - 96) + abs(y - 50) <= 5 and hsh(x, y, 7) > 0.15:
                b.set(x, y, farbe if abs(x - 96) + abs(y - 50) <= 3 else farbe2)

    e = Bild(EW, TH, wrap=True)                          # Rand (u = 0 außen), nahtlos in y
    for v in range(TH):
        for u in range(0, 7):                            # Reling: dunkle Bordwand + Handlauf
            c = '#1f2a3a' if u < 2 else ('#3a4a63' if u < 4 else ('#a3764a' if u < 6 else '#5b4128'))
            if u == 4 and hsh(u, v, 1) > 0.7:
                c = '#c69b62'
            e.set(u, v, c)
        if v % 25 == 12:                                 # Relingsstützen
            e.rect(5, v - 1, 9, v + 2, '#3a4a63')
            e.set(8, v, '#1f2a3a')
    # Laterne (Flamme kommt aus der Animation, flameE bei x 9, y 10)
    e.rect(6, 6, 13, 15, '#2b2b2b'); e.rect(7, 7, 12, 14, '#5a3a1a'); e.rect(8, 8, 11, 13, '#ffd61a')
    # Rettungsring
    e.ellipse(16, 34, 7, 7, '#e8e8e8', dicke=3)
    for (x, y) in [(16, 27), (16, 28), (16, 40), (16, 41), (9, 34), (10, 34), (22, 34), (23, 34)]:
        e.set(x, y, '#c8323a')
    e.ellipse(16, 34, 7.6, 7.6, '#7a1c22', dicke=0.8)
    # Poller mit Tau
    e.ellipse(12, 56, 3.5, 3.5, '#2b2b2b'); e.ellipse(12, 56, 2, 2, '#535353')
    for k in range(6):
        e.set(15 + k, 56 + (k % 2), '#c5b7a0')
    # Taurolle
    for r, c in [(6, '#a89370'), (4.6, '#c5b7a0'), (3.2, '#a89370'), (1.8, '#7a6a4a')]:
        e.ellipse(18, 73, r, r, c, dicke=1.2)
    e.ellipse(18, 73, 6.6, 6.6, '#5b4a2c', dicke=0.7)
    # Kiste
    e.rect(9, 86, 21, 97, '#7d5f3e'); e.rect(9, 86, 21, 87, '#b0915f'); e.rect(9, 96, 21, 97, '#3a2412')
    for y in range(87, 96):
        e.set(9 + (y - 87) * 12 // 9, y, '#5b4128')
    e.rect(9, 86, 10, 97, '#3a2412'); e.rect(20, 86, 21, 97, '#3a2412')
    meta = {"dim": {"rand": 0.16}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "flameE", "x": 9, "y": 10, "small": True},
                     {"t": "sparksE", "n": 2, "x": 9, "y": 8, "rise": 12},
                     {"t": "dust", "n": 14, "phone": 0, "y0": 4, "y1": 96, "speed": 1.1, "dir": -1, "cols": ["#e5f5fa", "#b3d8f9"]},
                     {"t": "glintAt", "pts": [[96, 12], [58, 50], [134, 50], [96, 88], [30, 22], [160, 74]], "cols": ["#ffffff", "#e5f5fa"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  2) DUELTISCH — Spielmatte aus Filz auf einem Holztisch; Rand: Tischkante, Tasse, Kartenstapel, Würfel, Kerze
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def dueltisch():
    b = Bild(TW, TH)
    filz, filz2, filz3 = '#2a5a44', '#245040', '#33664c'
    for y in range(TH):
        for x in range(TW):
            n = hsh(x, y, 11)
            c = filz2 if n < bay(x, y) * 0.45 else filz
            if n > 0.96:
                c = filz3
            b.set(x, y, c)
    for x in range(TW):                                  # Holz jenseits der Matte (nur auf breiten Bildschirmen sichtbar)
        d = min((x - 14) % TW, (178 - x) % TW)
        if x < 14 or x >= 178:
            for y in range(TH):
                c = '#6e4a2c' if hsh(x // 4, y, 12) > 0.15 else '#5a3a20'
                if (y + x // 40) % 12 == 0:
                    c = '#4a2e18'
                b.set(x, y, c)
        elif x in (14, 177):
            for y in range(TH):
                b.set(x, y, '#1e3a2c')
        elif x in (16, 175):                              # Ziernaht
            for y in range(TH):
                if y % 3 != 2:
                    b.set(x, y, '#c9a560')
    gold, gold2 = '#d1a148', '#a87a30'                     # aufgedrucktes Emblem
    ring_punkte(b, 96, 50, 36, gold, 0.0, 1, 1.0)
    ring_punkte(b, 96, 50, 33, gold2, 0.5, 2, 1.0)
    ring_punkte(b, 96, 50, 20, gold2, 0.0, 3, 1.0)
    for i in range(-14, 15):                              # Raute im Inneren
        for (x, y) in [(96 + i, 50 - (14 - abs(i))), (96 + i, 50 + (14 - abs(i)))]:
            b.set(x, y, gold)
    for (x, y) in [(96, 50), (95, 50), (97, 50), (96, 49), (96, 51)]:
        b.set(x, y, '#fff196')
    for a in range(16):                                   # Sternspitzen auf dem Ring
        w = a * math.pi / 8
        b.set(96 + math.cos(w) * 38.5, 50 + math.sin(w) * 38.5, gold)

    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 6):                             # Tischkante
            c = ['#2a1a0e', '#4a2e18', '#6e4a2c', '#8a5e38', '#6e4a2c', '#4a2e18'][u]
            if u == 3 and hsh(u, v, 2) > 0.8:
                c = '#a8774a'
            e.set(u, v, c)
        for u in range(6, 12):                            # Holz bis zur Matte
            e.set(u, v, '#6e4a2c' if hsh(u, v // 3, 4) > 0.2 else '#5a3a20')
        e.set(12, v, '#1e3a2c')
    # Kerze (flameE small bei x 9, y 10)
    e.ellipse(9, 12, 4, 4, '#a89370'); e.ellipse(9, 12, 2.6, 2.6, '#f9ecb3'); e.set(9, 12, '#3a2412')
    # Kaffeetasse
    e.ellipse(17, 30, 5.5, 5.5, '#e6e6e6'); e.ellipse(17, 30, 4, 4, '#3a2412'); e.ellipse(17, 30, 2.5, 2.5, '#5b3a1c')
    e.rect(22, 29, 25, 32, '#e6e6e6'); e.set(23, 30, '#6e4a2c')
    # Kartenstapel (Rückseiten)
    for k in range(3):
        e.rect(8 + k, 47 - k, 20 + k, 63 - k, '#141414')
        e.rect(9 + k, 48 - k, 19 + k, 62 - k, '#2c4a9a')
    e.rect(12, 52, 17, 56, '#d1a148'); e.set(14, 54, '#fff196')
    # Würfel
    e.rect(9, 72, 15, 78, '#f0f0f0'); e.set(10, 73, '#141414'); e.set(12, 75, '#141414'); e.set(13, 76, '#141414')
    e.rect(17, 76, 23, 82, '#c8323a'); e.set(18, 77, '#f0f0f0'); e.set(21, 80, '#f0f0f0')
    # Deckbox
    e.rect(8, 88, 22, 97, '#5a2a6e'); e.rect(8, 88, 22, 89, '#8066b2'); e.rect(13, 91, 17, 94, '#d1a148')
    meta = {"dim": {"rand": 0.2}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "flameE", "x": 9, "y": 10, "small": True},
                     {"t": "dust", "n": 10, "phone": 0, "y0": 4, "y1": 96, "speed": 0.4, "dir": 1, "cols": ["#a89370", "#c5b7a0"]},
                     {"t": "glintAt", "pts": [[96, 14], [60, 50], [132, 50], [96, 86], [96, 50]], "cols": ["#fff196", "#d1a148"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  3) STRANDDECKE — rot-weiß karierte Picknickdecke im Sand; Rand: Sand mit Eimer, Schaufel, Seestern, Muscheln
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def stranddecke():
    b = Bild(TW, TH)
    sand, sand2, sand3, sand4 = '#e0c48c', '#d1b078', '#ecd8a8', '#b8955e'
    for y in range(TH):
        for x in range(TW):
            n = hsh(x, y, 31)
            c = sand2 if n < bay(x, y) * 0.5 else sand
            if n > 0.95:
                c = sand3
            elif n < 0.03:
                c = sand4
            b.set(x, y, c)
    rot, weiss, rosa, schatten = '#a8403e', '#e8dcc8', '#c88a80', '#7a2a2a'
    X0, X1 = 26, 166                                     # Decke (über die volle Höhe)
    for y in range(TH):
        for x in range(X0, X1):
            sx = ((x - X0) // 8) % 2 == 0
            sy = (y // 8) % 2 == 0
            if sx and sy:
                c = rot
            elif sx or sy:
                c = rosa                                 # nur eine Richtung kariert: Mischton
            else:
                c = weiss
            if (x + y * 3) % 23 == 0 and hsh(x, y, 32) > 0.5:
                c = schatten if c == rot else ('#d8c8c0' if c == weiss else c)   # Webstruktur
            b.set(x, y, c)
        for x in (X0, X1 - 1):                           # Saum
            b.set(x, y, schatten)
        for (x, d) in ((X0 - 1, -1), (X1, 1)):            # Fransen
            if y % 3 != 2:
                b.set(x, y, weiss)
                if y % 3 == 0:
                    b.set(x + d, y, weiss)
                    b.set(x + 2 * d, y, sand4)
    for k in range(0):                                    # (keine Falten: zu unruhig)
        fy = int(hsh(k, 1, 33) * TH)
        fx = X0 + 4 + int(hsh(k, 2, 33) * (X1 - X0 - 40))
        for i in range(28):
            x, y = fx + i, fy + i // 4
            if bay(x, y) < 0.5:
                b.set(x, y, schatten if b.get(x, y) == rot else '#c8b0a8')
    # Muscheln im Sand jenseits der Decke
    for (x, y) in [(8, 20), (180, 64), (14, 82), (186, 12)]:
        b.sprite(x, y, ['.w.', 'wpw', '.w.'], {'w': '#f4eee4', 'p': '#e88890'})

    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        grenze = 11 + int(round(math.sin(v * 0.31) * 1.5 + hsh(1, v // 3, 34) * 2))
        for u in range(0, grenze):
            n = hsh(u, v, 35)
            c = sand2 if n < bay(u, v) * 0.5 else sand
            if n > 0.95:
                c = sand3
            e.set(u, v, c)
        e.set(grenze, v, sand4)
    # Eimer (rot, mit Henkel)
    e.ellipse(13, 22, 6, 6, '#c8323a'); e.ellipse(13, 22, 4.4, 4.4, '#e0c48c'); e.ellipse(13, 22, 3, 3, '#d1b078')
    e.ellipse(13, 22, 7.4, 7.4, '#2b2b2b', dicke=0.6)
    # Schaufel (gelb)
    e.rect(6, 48, 18, 50, '#d1a148'); e.ellipse(21, 49, 4, 3.5, '#ffd61a'); e.set(21, 49, '#d1a148')
    # Seestern
    e.sprite(7, 70, ['...o...', '...o...', 'oooOooo', '..ooo..', '.oo.oo.', 'o.....o'],
             {'o': '#ee6428', 'O': '#ff9b3a'})
    # Muscheln
    e.sprite(16, 86, ['.ww.', 'wpww', '.ww.'], {'w': '#f4eee4', 'p': '#e88890'})
    e.sprite(5, 92, ['bb', 'bw'], {'b': '#9aa3b2', 'w': '#f4eee4'})
    meta = {"dim": {"rand": 0.12}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "dust", "n": 20, "phone": 0, "y0": 4, "y1": 96, "speed": 0.9, "dir": 1, "cols": ["#ecd8a8", "#d1b078", "#f4eee4"]},
                     {"t": "glintAt", "pts": [[10, 30], [182, 70], [186, 22], [6, 88], [96, 50]], "cols": ["#ffffff", "#fff196"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  4) HOLOARENA — dunkler Boden mit Holo-Raster (Puls), Emitter-Ringe; Rand: Metallreling mit Lichtleiste und Konsolen
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def holoarena():
    b = Bild(TW, TH)
    lit, half = Bild(TW, TH), Bild(TW, TH)
    boden, boden2, linie, cyan, cyan2 = '#1a2440', '#202c4c', '#2a4a6a', '#3fd6e6', '#2a8aa8'
    for y in range(TH):
        for x in range(TW):
            b.set(x, y, boden2 if (hsh(x, y, 41) < bay(x, y) * 0.35) else boden)
    for y in range(TH):                                  # Raster 24 × 25
        for x in range(TW):
            if x % 24 == 0 or y % 25 == 0:
                b.set(x, y, linie)
                if (x % 24 == 0 and y % 25 == 0):
                    b.set(x, y, cyan2)
                    lit.set(x, y, cyan)
                elif (x + y) % 2 == 0:
                    lit.set(x, y, cyan2)
                    if (x + y) % 4 == 0:
                        half.set(x, y, cyan2)
    for r, c, d in [(38, cyan2, 2.0), (34, linie, 1.0), (24, cyan2, 1.0)]:   # Emitter
        ring_punkte(b, 96, 50, r, c, 0.0, 1, d)
    for y in range(8, 93):
        for x in range(54, 139):
            d = math.hypot(x + 0.5 - 96, y + 0.5 - 50)
            if 23 < d <= 38 and (37 <= d or d <= 24 or (int(math.degrees(math.atan2(y - 50, x - 96))) // 15) % 2 == 0 and 30 < d < 32):
                lit.set(x, y, cyan)
                if bay(x, y) < 0.5:
                    half.set(x, y, cyan)
            elif 33 <= d < 34:
                b.set(x, y, '#18304a')
    for y in range(44, 57):                              # Sechseck in der Mitte
        for x in range(89, 104):
            dx, dy = abs(x + 0.5 - 96), abs(y + 0.5 - 50)
            if dx * 0.6 + dy <= 6.5:
                b.set(x, y, '#142040')
                if dx * 0.6 + dy > 5.3:
                    b.set(x, y, cyan2); lit.set(x, y, cyan); half.set(x, y, cyan)
    b.set(96, 50, '#c9f8ff'); lit.set(96, 50, '#ffffff')

    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 8):                             # Metallreling
            c = ['#08060c', '#2b2f3a', '#4a5060', '#6a7080', '#4a5060', '#2b2f3a', '#3fd6e6' if v % 4 < 2 else '#2a8aa8', '#141826'][u]
            e.set(u, v, c)
    for (y0, farbe) in [(14, '#3fd6e6'), (62, '#e06ad8')]:   # Konsolen
        e.rect(8, y0, 22, y0 + 14, '#2b2f3a'); e.rect(9, y0 + 1, 21, y0 + 13, '#0a1830')
        for k in range(5):
            w = 2 + int(hsh(k, y0, 42) * 9)
            e.rect(10, y0 + 2 + k * 2, 10 + w, y0 + 3 + k * 2, farbe)
    for y0 in (40, 88):                                  # Projektorknoten
        e.ellipse(13, y0, 4, 4, '#4a5060'); e.ellipse(13, y0, 2.4, 2.4, '#2a8aa8'); e.set(13, y0, '#c9f8ff')
    meta = {"dim": {"rand": 0.18}, "ew": EW, "tile": TW, "kampagne": True, "overlays": ["grid-lit", "grid-half"],
            "anim": [{"t": "pulse", "src": "grid", "period": 3600},
                     {"t": "glintAt", "pts": [[96, 50], [72, 25], [120, 25], [72, 75], [120, 75], [24, 50], [168, 50]], "cols": ["#c9f8ff", "#3fd6e6"]},
                     {"t": "dust", "n": 14, "phone": 0, "y0": 4, "y1": 96, "speed": 0.6, "dir": -1, "cols": ["#2a8aa8", "#3fd6e6", "#8066b2"]}]}
    return b, e, meta, {'grid-lit': lit, 'grid-half': half}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  5) BETTDECKE — Patchwork-Decke (Flicken 24 × 25) mit gesticktem Stern; Rand: Dielen, Kuscheltier, Buch, Socken
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
STOFFE = [('#b8483a', '#d86a58'), ('#4a6a9a', '#7e9ac8'), ('#d1a148', '#f0d088'), ('#5a8a5a', '#8ab88a'),
          ('#8a5a8a', '#b88ab8'), ('#c8784a', '#e8a878'), ('#3a5a6a', '#6a8a9a'), ('#a83a5a', '#d86a8a')]


def bettdecke():
    b = Bild(TW, TH)
    for py in range(4):
        for pxi in range(8):
            s1, s2 = STOFFE[int(hsh(pxi, py, 51) * len(STOFFE))]
            muster = int(hsh(pxi, py, 52) * 5)
            for y in range(py * 25, py * 25 + 25):
                for x in range(pxi * 24, pxi * 24 + 24):
                    lx, ly = x - pxi * 24, y - py * 25
                    c = s1
                    if muster == 1 and (lx // 3) % 2 == 0:
                        c = s2                                       # Streifen
                    elif muster == 2 and lx % 6 in (2, 3) and ly % 6 in (2, 3):
                        c = s2                                       # Punkte
                    elif muster == 3 and ((lx // 4) + (ly // 4)) % 2 == 0:
                        c = s2                                       # Karo
                    elif muster == 4 and (lx + ly) % 7 == 0:
                        c = s2                                       # Schräglinien
                    if lx in (0, 23) or ly in (0, 24):
                        c = '#3a2a2a'                                # Naht
                    elif lx in (1, 22) or ly in (1, 23):
                        if bay(x, y) < 0.5:
                            c = '#3a2a2a'                            # Bausch zur Naht hin
                    if (lx == 2 or ly == 2) and (x + y) % 3 == 0 and lx < 22 and ly < 23:
                        c = '#f4eee4'                                # Steppstich
                    b.set(x, y, c)
    b.ellipse(96, 50, 11, 11, '#f4eee4'); b.ellipse(96, 50, 9.5, 9.5, '#2c3a6a')   # gestickter Stern
    for k in range(5):
        w = -math.pi / 2 + k * 2 * math.pi / 5
        for r in range(0, 9):
            b.set(96 + math.cos(w) * r, 50 + math.sin(w) * r, '#ffd61a')
    b.ellipse(96, 50, 3, 3, '#ffd61a'); b.set(96, 50, '#fff196')

    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 10):                            # Dielen neben der Decke
            c = '#7a5a3a' if (u + (v // 20)) % 5 else '#4a3020'
            if hsh(u, v, 53) < 0.12:
                c = '#5e4228'
            e.set(u, v, c)
        e.set(10, v, '#3a2a2a')
        e.set(11, v, '#f4eee4' if v % 2 == 0 else '#c5b7a0')          # Saumband
    # Kuscheltier (Teddy, von oben)
    e.ellipse(17, 24, 6, 7, '#a8774a'); e.ellipse(17, 18, 4, 3.5, '#c69b62')
    e.ellipse(13, 15, 1.8, 1.8, '#a8774a'); e.ellipse(21, 15, 1.8, 1.8, '#a8774a')
    e.set(16, 18, '#141414'); e.set(18, 18, '#141414'); e.set(17, 19, '#3a2412')
    # Buch
    e.rect(9, 48, 23, 60, '#2c4a9a'); e.rect(9, 48, 23, 49, '#7e9ac8'); e.rect(10, 50, 22, 59, '#3a5aa8'); e.rect(15, 52, 18, 55, '#d1a148')
    # Socken
    e.rect(10, 76, 14, 86, '#f4eee4'); e.rect(10, 86, 17, 89, '#f4eee4'); e.rect(10, 76, 14, 78, '#c8323a')
    e.rect(18, 80, 22, 90, '#7e9ac8'); e.rect(18, 90, 25, 93, '#7e9ac8'); e.rect(18, 80, 22, 82, '#2c4a9a')
    meta = {"dim": {"rand": 0.22}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "dust", "n": 10, "phone": 0, "y0": 4, "y1": 96, "speed": 0.3, "dir": 1, "cols": ["#f4eee4", "#c5b7a0"]},
                     {"t": "glintAt", "pts": [[96, 41], [104, 47], [88, 47]], "cols": ["#fff196", "#ffffff"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  6) RASEN — Picknickrasen mit Blumen und Kreidekreis; Rand: Hecke mit Blüten, Trittsteine
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def rasen():
    b = Bild(TW, TH)
    g1, g2, g3, g4 = '#4a8a3a', '#3e7a32', '#5aa048', '#2e5e26'
    for y in range(TH):
        for x in range(TW):
            n = hsh(x, y, 61)
            m = hsh(x // 6, y // 5, 67)                    # ruhige Flecken statt Einzelpixel-Rauschen
            c = g2 if m < 0.4 and bay(x, y) < 0.5 else g1
            if hsh(x, y // 2, 62) > 0.955:
                c = g3                                    # Halme (2 px hoch)
            elif n < 0.015:
                c = g4
            b.set(x, y, c)
    for k in range(26):                                   # Blumen
        x, y = int(hsh(k, 1, 63) * TW), int(hsh(k, 2, 63) * TH)
        if math.hypot(x - 96, y - 50) < 42:
            continue
        art = int(hsh(k, 3, 63) * 3)
        blatt = ['#f4eee4', '#b88ae0', '#ffd61a'][art]
        b.sprite(x - 1, y - 1, ['.b.', 'bcb', '.b.'], {'b': blatt, 'c': '#ffd61a' if art != 2 else '#ee6428'})
    for k in range(6):                                    # Kleefelder
        cx, cy = int(hsh(k, 4, 63) * TW), int(hsh(k, 5, 63) * TH)
        for i in range(-4, 5):
            for j in range(-3, 4):
                if hsh(cx + i, cy + j, 64) > 0.6 and i * i + j * j < 14:
                    b.set(cx + i, cy + j, g3)
    kreide, kreide2 = '#f4eee4', '#c5d8b8'                # Kreidekreis
    ring_punkte(b, 96, 50, 37, kreide, 0.3, 7, 2.0)
    ring_punkte(b, 96, 50, 31, kreide2, 0.55, 8, 1.0)
    for i in range(-5, 6):
        for (x, y) in [(96 + i, 50 + i), (96 + i, 50 - i)]:
            if hsh(x, y, 9) > 0.25:
                b.set(x, y, kreide)

    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        grenze = 9 + int(round(math.sin(v * 0.42) * 1.5 + hsh(2, v // 2, 65) * 2))
        for u in range(0, grenze):                        # Hecke
            n = hsh(u, v, 66)
            c = '#1e4a1e' if n < 0.45 else ('#2e5e26' if n < 0.85 else '#3e7a32')
            if u == grenze - 1:
                c = '#14321a'
            e.set(u, v, c)
    for k in range(9):                                    # Blüten in der Hecke
        y = 5 + k * 11
        col = ['#e88890', '#f4eee4', '#ffd61a'][k % 3]
        e.sprite(2 + (k % 3) * 2, y, ['.b.', 'bcb', '.b.'], {'b': col, 'c': '#ee6428' if col != '#ffd61a' else '#c8784a'})
    for (y0, r) in [(30, 4.5), (60, 4), (84, 4.5)]:       # Trittsteine
        e.ellipse(17, y0, r + 1, r, '#8a8a8a'); e.ellipse(17, y0, r, r - 1, '#a8a8a8'); e.set(16, y0 - 1, '#c8c8c8')
    meta = {"dim": {"rand": 0.16}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "dust", "n": 16, "phone": 0, "y0": 4, "y1": 96, "speed": 0.5, "dir": -1, "cols": ["#ffd61a", "#f4eee4", "#e88890"]},
                     {"t": "glintAt", "pts": [[20, 20], [170, 76], [40, 86], [150, 14]], "cols": ["#ffffff", "#fff196"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  7) LAGERFEUER — Bretter über Getränkekisten im Sand bei Nacht, Feuerschein; Rand: Feuerstelle, Treibholz, Kisten
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def lagerfeuer():
    b = Bild(TW, TH)
    sand, sand2, sand3 = '#5a4630', '#4a3826', '#7a5a38'
    for y in range(TH):
        for x in range(TW):
            n = hsh(x, y, 71)
            c = sand2 if n < bay(x, y) * 0.55 else sand
            if n > 0.96:
                c = sand3
            b.set(x, y, c)
    holz = ['#8a6b47', '#7d5f3e', '#96774f', '#6e5236']
    dunkel, fuge, hell, glut = '#5b4128', '#2e1f14', '#b0915f', '#d98a3a'
    X0, X1, BR = 32, 160, 16                              # acht Bretter längs, über die volle Höhe
    for i in range((X1 - X0) // BR):
        x0 = X0 + i * BR
        basis = holz[int(hsh(i, 1, 72) * 4)]
        for x in range(x0, x0 + BR):
            for y in range(TH):
                if x == x0 + BR - 1:
                    c = fuge
                else:
                    c = basis
                    n = hsh(x, y // 3, 73 + i)               # Maserung: kurze Läufe entlang y
                    if n < 0.10:
                        c = dunkel
                    elif n > 0.93:
                        c = hell
                    if x == x0 and hsh(i, y, 74) > 0.4:
                        c = hell                             # Lichtkante zum Feuer
                b.set(x, y, c)
        for ny in (18, 68):                                  # Nägel über den Kisten
            b.set(x0 + 3, ny, fuge); b.set(x0 + BR - 5, ny, fuge)
    for x in (X0 - 1, X1):                                   # Schattenkante im Sand
        for y in range(TH):
            b.set(x, y, '#2e1f14')
    # Feuerschein: Bayer-Mischung warmer Töne auf den Brettern zur Mitte hin (kein Alpha)
    for y in range(TH):
        for x in range(X0, X1 - 1):
            d = abs(x - 96) / 64.0
            if bay(x, y) > 0.55 + d * 0.5 and b.get(x, y) not in ('#2e1f14',):
                c = b.get(x, y)
                b.set(x, y, '#b0915f' if c in ('#8a6b47', '#96774f') else ('#96774f' if c in ('#7d5f3e', '#6e5236') else c))
    # Kerben und Brandflecken (Kartenspieler-Spuren)
    for (x, y) in [(70, 30), (124, 78), (48, 84), (140, 22)]:
        b.ellipse(x, y, 2.6, 1.8, '#3a2412'); b.set(x, y, '#5a3a1a')
    for (x, y) in [(10, 20), (182, 64), (14, 80), (186, 12)]:   # Glutstücke im Sand
        b.set(x, y, glut); b.set(x + 1, y, '#5a3a1a')

    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        grenze = 12 + int(round(math.sin(v * 0.27) * 1.5 + hsh(2, v // 3, 75) * 2))
        for u in range(0, grenze):
            n = hsh(u, v, 76)
            e.set(u, v, sand2 if n < bay(u, v) * 0.55 else sand)
        e.set(grenze, v, '#2e1f14')
    # Feuerstelle: Steinkreis mit Glut (Flamme kommt aus der Animation, flameE bei x 13, y 14)
    for k in range(10):
        w = k * math.pi / 5
        sx, sy = 13 + math.cos(w) * 7, 17 + math.sin(w) * 5
        e.ellipse(sx, sy, 2, 1.6, '#6e6e6e'); e.set(sx, sy - 1, '#9a9a9a')
    e.ellipse(13, 17, 4.6, 3.2, '#3a2412'); e.ellipse(13, 17, 3.2, 2, '#d98a3a'); e.ellipse(13, 17, 1.6, 1, '#ffd61a')
    for (u0, v0, u1, v1) in [(8, 18, 18, 14), (9, 14, 17, 19)]:   # Scheite
        for t in range(11):
            u, v = u0 + (u1 - u0) * t / 10, v0 + (v1 - v0) * t / 10
            e.set(u, v, '#5a3a1a')
    # Getränkekiste (blau, mit Flaschenhälsen)
    e.rect(6, 40, 22, 52, '#2b4a7a'); e.rect(6, 40, 22, 41, '#4a6aa8'); e.rect(6, 51, 22, 52, '#1f2a3a')
    for u in range(8, 21, 4):
        e.rect(u, 37, u + 2, 40, '#3a6a3a'); e.set(u, 36, '#c5b7a0')
    # Treibholz
    for t in range(16):
        e.set(5 + t, 66 + (t // 5), '#a89370'); e.set(5 + t, 67 + (t // 5), '#7a6a4a')
    e.set(9, 65, '#c5b7a0'); e.set(16, 68, '#5b4a2c')
    # Becher und Kartenschachtel
    e.rect(8, 82, 13, 89, '#c8323a'); e.rect(8, 82, 13, 83, '#e8dcc8')
    e.rect(15, 86, 22, 91, '#2b2b2b'); e.rect(16, 87, 21, 90, '#ffd61a')
    meta = {"dim": {"rand": 0.2}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "flameE", "x": 13, "y": 14},
                     {"t": "sparksE", "n": 4, "x": 13, "y": 12, "rise": 22},
                     {"t": "dust", "n": 16, "phone": 0, "y0": 4, "y1": 96, "speed": 0.8, "dir": -1, "cols": ["#ffd61a", "#ee6428", "#d98a3a"]},
                     {"t": "glintAt", "pts": [[10, 20], [182, 64], [14, 80], [186, 12]], "cols": ["#ffd61a", "#ee6428"]}]}
    return b, e, meta, {}


FELDER = {'schiffsdeck': schiffsdeck, 'dueltisch': dueltisch, 'stranddecke': stranddecke,
          'holoarena': holoarena, 'bettdecke': bettdecke, 'rasen': rasen, 'lagerfeuer': lagerfeuer}


def _lum(bild):
    s, n = 0.0, 0
    for zeile in bild.px:
        for c in zeile:
            if c:
                r, g, bl, _ = rgba(c)
                s += 0.2126 * r + 0.7152 * g + 0.0722 * bl
                n += 1
    return round(s / max(1, n) / 2.55, 1)


def main():
    for fid, f in FELDER.items():
        b, e, meta, masken = f()
        ziel = os.path.join(WURZEL, 'public', 'bf', fid)
        os.makedirs(ziel, exist_ok=True)
        b.speichern(os.path.join(ziel, 'bg.png'))
        e.speichern(os.path.join(ziel, 'edge_l.png'))
        for name, m in masken.items():
            m.speichern(os.path.join(ziel, name + '.png'))
        meta['lum'] = _lum(b)
        for a in meta['anim']:                          # Ambient-Farben ebenfalls aus der Palette
            if 'cols' in a:
                a['cols'] = [snap(c) for c in a['cols']]
        with open(os.path.join(ziel, 'meta.json'), 'w', encoding='utf-8') as fh:
            json.dump(meta, fh, ensure_ascii=False)
        print(fid, 'lum', meta['lum'])


if __name__ == '__main__':
    main()
