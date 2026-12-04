# -*- coding: utf-8 -*-
"""Kampagnen-Kampffelder (Pixel Academy): Boden-Kacheln für Duelle der Kampagne backen.

Aufruf:  python3 scripts/kampffelder/kampagne.py
Schreibt je Feld nach public/bf/<id>/: bg.png (192×100, nahtlos in x und y), edge_l.png (30×100, Randstück am linken Brettrand,
u = 0 ganz außen; rechts gespiegelt), meta.json (Ambient wie bei den neutralen Feldern) und bei Bedarf Puls-Masken (<src>-lit/-half.png).
Format und Darstellung: public/app-fx-55.jsx (Kopfkommentar). Alle Farben werden auf die 256-Farben-Palette (data/palette.json) gerastet.

Felder:  schiffsdeck (Fähre), dueltisch (Spieltisch mit Matte), stranddecke (Picknickdecke im Sand), holoarena (Duell-Arena/Dome),
         bettdecke (Patchwork-Decke auf dem Zimmerboden), rasen (Picknickrasen auf dem Campus), lagerfeuer (Bretter über Kisten am Feuer);
         Orts-Felder: heissequelle, schwimmbad, vulkan, gewoelbe (Mosaik-Gewölbe/Ruinen), schreibtisch (Bibliothek, Büros), klassenzimmer,
         werkstatt, pflaster (Hauptstraße/Markt), buehne (Theater/Ballsaal), teppich (Gemeinschaftsräume, Gasthaus).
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


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  Bausteine für die Orts-Felder (8–17)
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def voronoi(cw, ch, seed, w=TW, h=TH):
    """Nahtlose Zellen (Steine, Platten): liefert f(x, y) → (d1, d2, zellen_id). Zellgröße muss w und h teilen."""
    nx, ny = w // cw, h // ch
    pts = {(i, j): (i * cw + 2 + hsh(i, j, seed) * (cw - 4), j * ch + 2 + hsh(i, j, seed + 1) * (ch - 4))
           for i in range(nx) for j in range(ny)}

    def at(x, y):
        ci, cj = int(x // cw), int(y // ch)
        best = []
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                i, j = ci + di, cj + dj
                px, py = pts[(i % nx, j % ny)]
                px += (i // nx) * w
                py += (j // ny) * h
                best.append((math.hypot(x + 0.5 - px, y + 0.5 - py), (i % nx) * 97 + (j % ny)))
        best.sort()
        return best[0][0], best[1][0], best[0][1]
    return at


def rauschen(b, farben, seed, schwelle=0.5, selten=None):
    """Grundfläche: Farbe 0, per Bayer-Mischung Farbe 1, vereinzelt `selten`."""
    for y in range(b.h):
        for x in range(b.w):
            n = hsh(x, y, seed)
            c = farben[1] if n < bay(x, y) * schwelle else farben[0]
            if selten and n > 0.965:
                c = selten
            b.set(x, y, c)


def rand_rauschen(e, farben, seed, u1):
    for v in range(TH):
        for u in range(0, u1):
            n = hsh(u, v, seed)
            e.set(u, v, farben[1] if n < bay(u, v) * 0.5 else farben[0])


def linie(b, x0, y0, x1, y1, c):
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for t in range(n + 1):
        b.set(x0 + (x1 - x0) * t / max(1, n), y0 + (y1 - y0) * t / max(1, n), c)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  8) HEISSEQUELLE — nasse Steinplatten mit Pfützen; Rand: dampfendes Becken mit Holzrand, Bambus, Handtuch, Holzeimer
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def heissequelle():
    b = Bild(TW, TH)
    steine = ['#8a8478', '#7a7468', '#968e80', '#6e685e']
    fuge, moos, nass, nass2 = '#4a463e', '#5a7a3a', '#5a6a78', '#6a7e8e'
    at = voronoi(24, 25, 81)
    for y in range(TH):
        for x in range(TW):
            d1, d2, z = at(x, y)
            if d2 - d1 < 1.6:
                c = moos if hsh(x // 2, y // 2, 82) > 0.8 else fuge
            else:
                c = steine[z % 4]
                n = hsh(x, y, 83)
                if n < bay(x, y) * 0.3:
                    c = '#6e685e' if c != '#6e685e' else '#5e5850'
                elif n > 0.97:
                    c = '#b0a898'
                if d2 - d1 < 3 and bay(x, y) < 0.35:
                    c = '#b0a898'                         # Kantenlicht
            b.set(x, y, c)
    for (cx, cy, rx, ry) in [(40, 22, 10, 4), (150, 78, 12, 4.5), (112, 18, 6, 2.5), (70, 84, 7, 3)]:   # Pfützen
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                    b.set(x, y, nass2 if (y < cy - ry * 0.3 and bay(x, y) < 0.5) else nass)
    ring_punkte(b, 96, 50, 36, '#b0a898', 0.45, 84, 2.0)          # Kreis aus hellen Kieseln
    for a in range(12):
        w = a * math.pi / 6
        x, y = 96 + math.cos(w) * 35, 50 + math.sin(w) * 35
        b.ellipse(x, y, 1.6, 1.3, '#d8d0c0')
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        rand = 14 + int(round(math.sin(v * 0.21) * 1.2))
        for u in range(0, rand):                          # Becken: türkis, Lichtwellen per Raster
            c = '#3a9aa8' if hsh(u, v, 85) < bay(u, v) * 0.6 else '#4ab0c0'
            if (u * 3 + v * 2 + int(hsh(u // 3, v // 4, 86) * 6)) % 11 == 0:
                c = '#9ae0e0'
            e.set(u, v, c)
        e.set(rand, v, '#5b4128'); e.set(rand + 1, v, '#8a6b47'); e.set(rand + 2, v, '#a3764a' if v % 6 else '#5b4128')   # Holzrand
    for v in range(TH):                                   # Bambusrohr
        e.set(24, v, '#3a6a3a'); e.set(25, v, '#5a8a3a'); e.set(26, v, '#7aaa4a' if v % 3 else '#5a8a3a'); e.set(27, v, '#3a6a3a')
        if v % 16 == 0:
            for u in range(23, 29):
                e.set(u, v, '#2a4a2a')
    for k in range(5):                                    # Blätter
        v0 = 6 + k * 20
        linie(e, 23, v0, 18, v0 - 4, '#5a8a3a'); linie(e, 23, v0 + 1, 19, v0 - 2, '#3a6a3a')
    e.rect(17, 34, 23, 44, '#e8dcc8'); e.rect(17, 34, 23, 35, '#f4eee4'); e.rect(17, 39, 23, 40, '#4a6a9a')   # gefaltetes Handtuch
    e.ellipse(20, 70, 4.5, 4.5, '#8a6b47'); e.ellipse(20, 70, 3, 3, '#4ab0c0'); e.ellipse(20, 70, 4.8, 4.8, '#5b4128', dicke=0.7)   # Holzeimer
    linie(e, 20, 70, 26, 76, '#a3764a')                   # Schöpfkelle
    e.ellipse(19, 90, 3.5, 2.5, '#d8d0c0'); e.ellipse(19, 90, 2, 1.2, '#f4eee4')   # Seifenstein
    meta = {"dim": {"rand": 0.14}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "dust", "n": 26, "phone": 0, "y0": 2, "y1": 98, "speed": 0.5, "dir": -1, "cols": ["#f4eee4", "#e5f5fa", "#c5c5c5"]},
                     {"t": "glintAt", "pts": [[40, 21], [150, 77], [112, 18], [70, 83], [96, 50]], "cols": ["#ffffff", "#9ae0e0"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  9) SCHWIMMBAD — weiße Beckenumrandung aus Fliesen mit blauem Mosaik-Emblem; Rand: Wasser, Überlaufrinne, Leiter, Rettungsring
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def schwimmbad():
    b = Bild(TW, TH)
    weiss, weiss2, fuge, blau, blau2 = '#e8ecec', '#d8e0e4', '#a8b8c0', '#2c6ac8', '#5a9ae0'
    for y in range(TH):
        for x in range(TW):
            if x % 12 == 0 or y % 10 == 0:
                c = fuge
            else:
                c = weiss2 if hsh(x // 12, y // 10, 91) < 0.25 else weiss
                if hsh(x, y, 92) < bay(x, y) * 0.12:
                    c = '#c8d4d8'
            b.set(x, y, c)
    for x in list(range(0, 12)) + list(range(180, 192)):    # blaues Fliesenband zum Becken hin
        for y in range(TH):
            if x % 12 != 0 and y % 10 != 0:
                b.set(x, y, blau if ((x // 12) + (y // 10)) % 2 else blau2)
    for y in range(TH):                                   # Mosaik-Emblem (Welle im Kreis) zwischen den Fugen
        for x in range(TW):
            d = math.hypot(x + 0.5 - 96, y + 0.5 - 50)
            if d >= 30 or x % 12 == 0 or y % 10 == 0:
                continue                                  # Fugen bleiben sichtbar
            if 26 <= d < 30:
                b.set(x, y, blau)
            elif d < 26:
                welle = 50 + math.sin((x - 96) * 0.25) * 4
                if y > welle + 4:
                    b.set(x, y, blau)
                elif y > welle:
                    b.set(x, y, blau2)
                else:
                    b.set(x, y, '#b3d8f9')
    for (x, y) in [(30, 20), (160, 80), (60, 88), (136, 14)]:   # nasse Fußspuren
        b.ellipse(x, y, 1.6, 2.4, '#c8d4d8'); b.ellipse(x + 4, y + 5, 1.6, 2.4, '#c8d4d8')
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 15):
            c = '#2a8ad8' if hsh(u, v, 93) < bay(u, v) * 0.55 else '#3aa0e8'
            if (u * 2 + v * 3 + int(hsh(u // 4, v // 5, 94) * 7)) % 13 == 0:
                c = '#b3e8f9'
            e.set(u, v, c)
        e.set(15, v, '#e8ecec'); e.set(16, v, '#4a5060' if v % 3 else '#2b2f3a'); e.set(17, v, '#e8ecec')   # Überlaufrinne
    for v0 in (14, 22):                                   # Leiter (Handläufe ins Wasser)
        linie(e, 8, v0, 24, v0, '#c5c5c5'); linie(e, 8, v0 + 1, 24, v0 + 1, '#7a7a8a')
        e.rect(23, v0 - 1, 26, v0 + 2, '#7a7a8a')
    for u in (10, 13):
        linie(e, u, 15, u, 21, '#c5c5c5')
    e.ellipse(21, 48, 6, 6, '#e8e8e8', dicke=2.6)          # Rettungsring
    for (x, y) in [(21, 42), (21, 54), (15, 48), (27, 48)]:
        e.set(x, y, '#c8323a'); e.set(x + (1 if x == 15 else -1 if x == 27 else 0), y + (1 if y == 42 else -1 if y == 54 else 0), '#c8323a')
    e.rect(18, 66, 28, 82, '#ee6428')                     # Handtuch, gestreift
    for v in range(66, 82, 4):
        e.rect(18, v, 28, v + 2, '#ffd61a')
    e.ellipse(22, 92, 4, 4, '#f4eee4'); e.rect(18, 91, 26, 93, '#c8323a'); e.rect(21, 88, 23, 96, '#2c6ac8')   # Wasserball
    meta = {"dim": {"rand": 0.12}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "glintAt", "pts": [[96, 50], [86, 40], [108, 58], [6, 30], [186, 70], [30, 20], [160, 80]], "cols": ["#ffffff", "#b3e8f9"]},
                     {"t": "dust", "n": 8, "phone": 0, "y0": 4, "y1": 96, "speed": 0.4, "dir": 1, "cols": ["#ffffff", "#b3e8f9"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  10) VULKAN — Basaltplatten mit glühenden Rissen (Puls); Rand: Lavastrom mit Flammen und Funken
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def vulkan():
    b = Bild(TW, TH)
    lit, half = Bild(TW, TH), Bild(TW, TH)
    basalt = ['#2b2b2b', '#353535', '#3a3230', '#262226']
    at = voronoi(32, 25, 101)
    for y in range(TH):
        for x in range(TW):
            d1, d2, z = at(x, y)
            if d2 - d1 < 1.3:
                b.set(x, y, '#5a1a10')
                lit.set(x, y, '#ee6428' if d2 - d1 < 0.7 else '#c8323a')
                if d2 - d1 < 0.7 and bay(x, y) < 0.5:
                    half.set(x, y, '#ee6428')
                continue
            c = basalt[z % 4]
            n = hsh(x, y, 102)
            if n < bay(x, y) * 0.3:
                c = '#1e1a1e'
            elif n > 0.975:
                c = '#535353'
            if d2 - d1 < 2.6 and bay(x, y) < 0.4:
                c = '#4a2a1e'                             # Glutsaum an den Rissen
            b.set(x, y, c)
    for (r, c, d, s) in [(37, '#141418', 2.0, 103), (31, '#4a2a1e', 1.0, 104)]:   # Obsidianring
        ring_punkte(b, 96, 50, r, c, 0.1, s, d)
    for a in range(6):
        w = a * math.pi / 3
        x, y = 96 + math.cos(w) * 34, 50 + math.sin(w) * 34
        b.ellipse(x, y, 2, 2, '#141418'); b.set(x, y - 1, '#6a6a8a')
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        rand = 11 + int(round(math.sin(v * 0.33) * 1.5 + hsh(3, v // 4, 105)))
        for u in range(0, rand):
            n = hsh(u, (v + u * 2) // 2, 106)
            c = '#ee6428' if n < 0.55 else ('#ffd61a' if n < 0.7 else '#c8323a')
            if hsh(u // 2, v // 3, 107) > 0.82:
                c = '#3a1a10'                             # Kruste
            e.set(u, v, c)
        e.set(rand, v, '#5a1a10'); e.set(rand + 1, v, '#2b2b2b'); e.set(rand + 2, v, '#353535')
    for (u, v, r) in [(20, 16, 3.5), (24, 44, 2.6), (19, 70, 4), (25, 90, 2.4)]:   # Brocken
        e.ellipse(u, v, r, r * 0.8, '#262226'); e.set(u - 1, v - 1, '#535353')
    meta = {"dim": {"rand": 0.2}, "ew": EW, "tile": TW, "kampagne": True, "overlays": ["lava-lit", "lava-half"],
            "anim": [{"t": "pulse", "src": "lava", "period": 2800},
                     {"t": "flameE", "x": 6, "y": 30},
                     {"t": "flameE", "x": 5, "y": 78, "small": True},
                     {"t": "sparksE", "n": 5, "x": 6, "y": 28, "rise": 26},
                     {"t": "dust", "n": 22, "phone": 0, "y0": 4, "y1": 96, "speed": 0.9, "dir": -1, "cols": ["#ffd61a", "#ee6428", "#c8323a"]}]}
    return b, e, meta, {'lava-lit': lit, 'lava-half': half}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  11) GEWOELBE — antikes Steinchen-Mosaik (Rauten, Rosette); Rand: Sandsteinmauer mit Wandfackel, Geröll, Säulentrommel
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def gewoelbe():
    b = Bild(TW, TH)
    for y in range(TH):
        for x in range(TW):
            fuge = x % 4 == 3 or y % 4 == 3
            tx, ty = x // 4 * 4 + 1.5, y // 4 * 4 + 1.5        # Farbe je Steinchen
            mx, my = tx % 24, ty % 20
            r = abs(mx - 12) / 12 + abs(my - 10) / 10
            if r < 0.42:
                c = '#d1a148'
            elif r < 0.62:
                c = '#7a2a2a'
            else:
                c = '#8a6b47' if hsh(x // 4, y // 4, 111) > 0.3 else '#7d5f3e'
            d = math.hypot(tx - 96, ty - 50)
            if d < 40:                                    # Rosette
                w = math.atan2(ty - 50, tx - 96)
                if d >= 36:
                    c = '#2a8aa8'
                elif d >= 33:
                    c = '#d1a148'
                elif d >= 12:
                    c = '#c8b088' if (int((w + math.pi) / (math.pi / 8)) % 2 == 0) == (d < 22) else '#a8403e'
                elif d >= 9:
                    c = '#2a8aa8'
                else:
                    c = '#ffd61a'
            if hsh(x // 4, y // 4, 112) > 0.97:
                c = '#3a2a1a'                             # ausgebrochene Steinchen
            if fuge:                                      # Fuge: dunklere Stufe der Steinchenfarbe (kein Gitter)
                c = {'#d1a148': '#a87a30', '#7a2a2a': '#5a1a10', '#8a6b47': '#6e5236', '#7d5f3e': '#6e5236', '#2a8aa8': '#1f5a7a',
                     '#c8b088': '#a89370', '#a8403e': '#7a2a2a', '#ffd61a': '#d1a148'}.get(c, '#3a2a1a')
            elif hsh(x, y, 113) > 0.9:
                c = {'#d1a148': '#f0d088', '#8a6b47': '#96774f'}.get(c, c)
            b.set(x, y, c)
    for (x, y) in [(20, 12), (172, 84), (150, 8)]:        # Moos in den Fugen
        for k in range(6):
            b.set(x + k, y + (k % 3) - 1, '#5a7a3a')
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 10):                            # Sandsteinquader
            c = '#b0915f' if hsh(u // 10, (v + (u // 10) * 6) // 12, 114) > 0.4 else '#a08050'
            if v % 12 == 0 or u == 9:
                c = '#5b4128'
            e.set(u, v, c)
    e.rect(9, 14, 13, 24, '#2b2b2b'); e.rect(10, 18, 16, 20, '#535353'); e.rect(15, 12, 19, 20, '#5a3a1a')   # Wandfackel
    e.rect(14, 10, 20, 12, '#2b2b2b')
    for (u, v, r) in [(14, 44, 3), (19, 48, 2.2), (12, 52, 1.8), (22, 54, 1.4)]:   # Geröll
        e.ellipse(u, v, r, r * 0.8, '#a08050'); e.set(u, v - 1, '#c8b088')
    e.ellipse(17, 78, 7, 5, '#c8b088'); e.ellipse(17, 78, 7.4, 5.4, '#7a6a4a', dicke=0.8)   # Säulentrommel
    for k in range(-5, 6, 2):
        e.set(17 + k, 78, '#a89370')
    for k in range(6):
        e.set(11 + k, 92 + (k % 2), '#5a7a3a')
    meta = {"dim": {"rand": 0.2}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "flameE", "x": 17, "y": 8, "small": True},
                     {"t": "sparksE", "n": 2, "x": 17, "y": 6, "rise": 14},
                     {"t": "dust", "n": 14, "phone": 0, "y0": 4, "y1": 96, "speed": 0.4, "dir": 1, "cols": ["#f0d088", "#c8b088"]},
                     {"t": "glintAt", "pts": [[96, 50], [72, 10], [120, 90], [24, 50], [168, 50], [48, 30], [144, 70]], "cols": ["#fff196", "#f0d088"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  12) SCHREIBTISCH — Lederauflage mit Goldprägung (Exlibris-Oval); Rand: Tischkante, Bücherstapel, Bankierslampe, Tintenfass
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def schreibtisch():
    b = Bild(TW, TH)
    leder, leder2, leder3 = '#7a2a2a', '#6a2222', '#8a3434'
    for y in range(TH):
        for x in range(TW):
            n = hsh(x, y, 121)
            c = leder2 if n < bay(x, y) * 0.5 else leder
            if n > 0.95:
                c = leder3
            b.set(x, y, c)
    for x in list(range(0, 16)) + list(range(177, 192)):    # Nussholz jenseits der Auflage
        for y in range(TH):
            c = '#4a2e18' if hsh(x // 3, y, 122) > 0.18 else '#3a2412'
            if (y * 2 + x // 30) % 17 == 0:
                c = '#2a1a0e'
            b.set(x, y, c)
    gold, gold2 = '#d1a148', '#a87a30'
    for x in (16, 176):
        for y in range(TH):
            b.set(x, y, '#2a1a0e')
    for x in (20, 23, 169, 172):                          # Prägelinien
        for y in range(TH):
            if x in (20, 172) or y % 4 != 3:
                b.set(x, y, gold if x in (20, 172) else gold2)
    for y in range(TH):
        for x in range(40, 153):
            d = ((x + 0.5 - 96) / 46) ** 2 + ((y + 0.5 - 50) / 34) ** 2
            if 0.92 <= d < 1.0:
                b.set(x, y, gold)
            elif 0.74 <= d < 0.78 and (x + y) % 2 == 0:
                b.set(x, y, gold2)
    b.sprite(84, 42, ['gggggg.gggggg',                     # aufgeschlagenes Buch
                      'g....g.g....g',
                      'g.ggg.g.ggg.g',
                      'g....g.g....g',
                      'g.ggg.g.ggg.g',
                      'g....ggg....g',
                      'ggggg.g.ggggg',
                      '......g......'], {'g': gold})
    for (x, y) in [(96, 22), (96, 78), (56, 50), (136, 50)]:
        b.sprite(x - 2, y - 2, ['..g..', '.gGg.', 'gGGGg', '.gGg.', '..g..'], {'g': gold2, 'G': gold})
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 6):
            c = ['#1a100a', '#2a1a0e', '#4a2e18', '#6e4a2c', '#4a2e18', '#2a1a0e'][u]
            e.set(u, v, c)
        for u in range(6, 13):
            e.set(u, v, '#4a2e18' if hsh(u // 3, v, 123) > 0.18 else '#3a2412')
    for k, (c, c2) in enumerate([('#2c4a9a', '#4a6aa8'), ('#3a6a3a', '#5a8a5a'), ('#7a2a2a', '#a8403e'), ('#d1a148', '#f0d088')]):   # Bücherstapel
        v0 = 6 + k * 5
        e.rect(7 + k % 2, v0, 22 - k % 2, v0 + 4, c); e.rect(7 + k % 2, v0, 22 - k % 2, v0 + 1, c2)
        e.rect(20 - k % 2, v0 + 1, 22 - k % 2, v0 + 4, '#e8dcc8')
    e.ellipse(14, 46, 2.5, 2.5, '#a87a30'); e.rect(13, 38, 15, 46, '#a87a30')   # Bankierslampe
    e.rect(9, 33, 21, 38, '#2a6a44'); e.rect(9, 33, 21, 34, '#3a8a5a'); e.rect(11, 38, 19, 39, '#fff196')
    e.rect(9, 64, 15, 70, '#141414'); e.rect(10, 62, 14, 64, '#2b2b2b')    # Tintenfass mit Feder
    linie(e, 12, 63, 22, 54, '#e8e8e8'); linie(e, 13, 62, 23, 55, '#c5c5c5')
    e.ellipse(15, 86, 4.5, 4.5, '#a87a30', dicke=1.2); e.ellipse(15, 86, 3.2, 3.2, '#b3d8f9'); linie(e, 19, 90, 24, 95, '#4a2e18')   # Lupe
    meta = {"dim": {"rand": 0.2}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "dust", "n": 14, "phone": 0, "y0": 4, "y1": 96, "speed": 0.3, "dir": 1, "cols": ["#f0d088", "#fff196"]},
                     {"t": "glintAt", "pts": [[96, 46], [96, 22], [96, 78], [56, 50], [136, 50], [20, 30], [172, 70]], "cols": ["#fff196", "#d1a148"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  13) KLASSENZIMMER — zusammengeschobene Schulbänke mit Kritzeleien und Bleistift-Duellkreis; Rand: Federmappe, Lineal, Apfel
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def klassenzimmer():
    b = Bild(TW, TH)
    holz, holz2, holz3 = '#d8b078', '#c8a068', '#e8c890'
    for y in range(TH):
        for x in range(TW):
            if x % 48 == 0 or y % 25 == 0:
                b.set(x, y, '#6e4a2c')
                continue
            if x % 48 == 1 or y % 25 == 1:
                b.set(x, y, holz3)
                continue
            n = hsh(x // 5, y, 131 + (x // 48) * 7 + (y // 25))
            c = holz2 if n < 0.22 else holz
            if hsh(x, y, 132) < bay(x, y) * 0.1:
                c = '#b8905a'
            b.set(x, y, c)
    blei, tinte = '#5a5a6a', '#2c4a9a'
    ring_punkte(b, 96, 50, 34, blei, 0.3, 133, 1.0)       # mit dem Zirkel gezogener Duellkreis
    ring_punkte(b, 96, 50, 31, blei, 0.6, 134, 1.0)
    b.set(96, 50, blei)
    b.sprite(10, 8, ['.b.b.', 'bbbbb', 'bbbbb', '.bbb.', '..b..'], {'b': '#c8323a'})   # Herz
    for k in range(5):                                    # Strichliste
        linie(b, 160 + k * 2, 70, 160 + k * 2, 76, blei)
    linie(b, 158, 75, 170, 71, blei)
    b.sprite(56, 80, ['ppp..p..p', 'p..p.pp.p', 'ppp..p.pp', 'p....p..p'], {'p': tinte})   # Initialen
    for (x, y) in [(132, 20), (30, 60), (176, 36)]:       # Tintenkleckse
        b.ellipse(x, y, 1.6, 1.3, tinte)
    b.sprite(140, 86, ['..y..', '.yyy.', 'yyyyy', '.y.y.'], {'y': '#ffd61a'})   # Stern-Aufkleber
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 4):
            e.set(u, v, ['#2b2f3a', '#7a7a8a', '#c5c5c5', '#4a5060'][u])   # Metallgestell
        for u in range(4, 11):
            e.set(u, v, '#d8b078' if hsh(u // 4, v, 135) > 0.2 else '#c8a068')
        e.set(11, v, '#6e4a2c')
    e.rect(7, 6, 24, 14, '#2c6ac8'); e.rect(7, 9, 24, 10, '#d1a148'); e.rect(22, 8, 24, 11, '#c5c5c5')   # Federmappe
    e.rect(8, 22, 14, 27, '#e88890'); e.rect(8, 22, 10, 27, '#2c6ac8')    # Radiergummi
    e.rect(18, 30, 21, 62, '#ffd61a')                     # Lineal
    for v in range(31, 62, 3):
        e.set(18, v, '#2b2b2b')
        if v % 6 == 1:
            e.set(19, v, '#2b2b2b')
    e.ellipse(12, 74, 4.5, 4.2, '#c8323a'); e.set(11, 72, '#ee6428'); e.rect(12, 68, 13, 71, '#5b4128'); e.set(14, 69, '#5a8a3a')   # Apfel
    for k, c in enumerate(['#ee6428', '#2c6ac8', '#3a6a3a']):   # Stifte
        linie(e, 7, 86 + k * 3, 20, 84 + k * 3, c); e.set(21, 84 + k * 3, '#e8c890'); e.set(22, 84 + k * 3, '#2b2b2b')
    meta = {"dim": {"rand": 0.12}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "dust", "n": 12, "phone": 0, "y0": 4, "y1": 96, "speed": 0.3, "dir": 1, "cols": ["#f4eee4", "#e8dcc8"]},
                     {"t": "glintAt", "pts": [[142, 87], [96, 16], [96, 84]], "cols": ["#ffffff", "#fff196"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  14) WERKSTATT — Riffelblech mit Nähten, Nieten, Ölflecken und gelbem Kreis; Rand: Warnstreifen, Werkzeug, Zahnrad, Ölkanne
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def werkstatt():
    b = Bild(TW, TH)
    stahl, stahl2, hoch, tief = '#6a7080', '#626878', '#8a909e', '#4a5060'
    rauschen(b, [stahl, stahl2], 141, 0.4)
    for j in range(TH // 10):                             # Riffel: kurze Schrägstege, abwechselnd gedreht
        for i in range(TW // 8):
            x0, y0 = i * 8 + 2, j * 10 + 3
            if (i + j) % 2 == 0:
                for k in range(4):
                    b.set(x0 + k, y0 + k, hoch); b.set(x0 + k + 1, y0 + k, tief)
            else:
                for k in range(4):
                    b.set(x0 + 3 - k, y0 + k, hoch); b.set(x0 + 4 - k, y0 + k, tief)
    for x in (0, 64, 128):                                # Plattennähte mit Nieten
        for y in range(TH):
            b.set(x, y, '#2b2f3a'); b.set(x + 1, y, '#a3a9b6')
        for y in range(5, TH, 10):
            b.set(x - 3, y, '#a3a9b6'); b.set(x + 4, y, '#a3a9b6'); b.set(x - 3, y + 1, tief); b.set(x + 4, y + 1, tief)
    for (cx, cy, rx, ry) in [(36, 76, 9, 4), (158, 24, 7, 3.5), (120, 90, 5, 2.5)]:   # Ölflecken
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2
                if d <= 1 and (d < 0.6 or bay(x, y) < 0.5):
                    b.set(x, y, '#2b2f3a' if d < 0.3 and bay(x, y) < 0.2 else '#3a3e48')
    ring_punkte(b, 96, 50, 36, '#ffd61a', 0.25, 142, 2.0)  # aufgesprühter Kreis
    for k in range(-4, 5):
        b.set(96 + k, 50, '#ffd61a'); b.set(96, 50 + k, '#ffd61a')
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 6):
            e.set(u, v, '#ffd61a' if ((u + v) // 3) % 2 == 0 else '#141414')   # Warnstreifen
        e.set(6, v, '#2b2f3a')
        for u in range(7, 13):
            e.set(u, v, '#6a7080' if hsh(u, v, 143) > bay(u, v) * 0.4 else '#626878')
    linie(e, 9, 10, 22, 16, '#a3a9b6'); linie(e, 9, 11, 22, 17, '#7a7a8a')   # Schraubenschlüssel
    e.ellipse(9, 10, 2.6, 2.6, '#a3a9b6'); e.set(8, 9, '#6a7080'); e.ellipse(23, 17, 2.2, 2.2, '#a3a9b6')
    e.rect(9, 28, 16, 31, '#c8323a'); linie(e, 16, 29, 24, 29, '#c5c5c5'); e.set(16, 30, '#a3a9b6')   # Schraubendreher
    e.ellipse(16, 50, 7, 7, '#a87a30', dicke=2.4)          # Zahnrad
    for a in range(8):
        w = a * math.pi / 4
        e.ellipse(16 + math.cos(w) * 7.2, 50 + math.sin(w) * 7.2, 1.4, 1.4, '#a87a30')
    e.ellipse(16, 50, 1.6, 1.6, '#6e4a2c')
    e.rect(10, 68, 20, 78, '#3a6a3a'); e.rect(10, 68, 20, 69, '#5a8a5a'); linie(e, 19, 69, 24, 64, '#3a6a3a')   # Ölkanne
    for (u, v) in [(10, 88), (16, 91), (21, 87)]:          # Muttern
        e.ellipse(u, v, 2, 2, '#a3a9b6'); e.set(u, v, '#2b2f3a')
    meta = {"dim": {"rand": 0.16}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "sparksE", "n": 3, "x": 16, "y": 46, "rise": 10},
                     {"t": "dust", "n": 12, "phone": 0, "y0": 4, "y1": 96, "speed": 0.5, "dir": 1, "cols": ["#a3a9b6", "#c5c5c5"]},
                     {"t": "glintAt", "pts": [[96, 50], [64, 25], [128, 75], [0, 45], [36, 74]], "cols": ["#ffffff", "#c9f8ff"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  15) PFLASTER — Kopfsteinpflaster der Hauptstraße mit Kreide-Duellkreis; Rand: Bordstein, Obstkiste, Laterne, Blumentopf
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def pflaster():
    b = Bild(TW, TH)
    steine = ['#a89370', '#968e80', '#b8a888', '#8a8478', '#a08050']
    at = voronoi(12, 10, 151)
    for y in range(TH):
        for x in range(TW):
            d1, d2, z = at(x, y)
            if d2 - d1 < 1.4:
                c = '#4a463e'
            else:
                c = steine[(z * 7) % 5]
                if d1 > 4.2 and bay(x, y) < 0.3:
                    c = '#6e685e'                         # Schattenseite
                elif d2 - d1 < 2.6 and y % 2 == 0 and bay(x, y) < 0.5:
                    c = '#d8d0c0'                         # abgelaufene Kante
            b.set(x, y, c)
    kreide = '#f4eee4'
    ring_punkte(b, 96, 50, 36, kreide, 0.35, 152, 1.6)
    for a in range(4):                                    # Kreide-Kompassstern (vier Spitzen)
        w = a * math.pi / 2
        for s in (-1, 1):
            w2 = w + s * math.pi / 4
            linie(b, 96 + math.cos(w) * 18, 50 + math.sin(w) * 18, 96 + math.cos(w2) * 5, 50 + math.sin(w2) * 5,
                  '#ffd61a' if a % 2 else kreide)
    for (x, y, c) in [(30, 14, '#e88890'), (166, 88, '#b3d8f9'), (60, 90, '#ffd61a')]:   # Konfetti vom Fest
        b.set(x, y, c); b.set(x + 1, y + 1, c)
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 6):
            c = '#c5c5c5' if (v // 20) % 2 == 0 else '#b0b0b0'
            if v % 20 == 0 or u == 5:
                c = '#6e6e6e'
            e.set(u, v, c)
        for u in range(6, 12):
            e.set(u, v, '#968e80' if hsh(u // 3, v // 3, 153) > 0.3 else '#4a463e')
    e.rect(9, 30, 25, 44, '#a3764a'); e.rect(9, 30, 25, 31, '#c69b62'); e.rect(9, 37, 25, 38, '#5b4128')   # Obstkiste
    for (u, c) in [(11, '#ee6428'), (15, '#ee6428'), (19, '#c8323a'), (23, '#ee6428')]:
        e.ellipse(u, 28, 2, 2, c); e.set(u - 1, 27, '#ffd61a' if c == '#ee6428' else '#e88890')
    e.rect(8, 6, 11, 20, '#2b2b2b'); e.rect(6, 4, 15, 6, '#2b2b2b'); e.rect(12, 6, 15, 12, '#ffd61a')   # Laterne an der Wand
    e.ellipse(16, 70, 5, 4, '#c8784a'); e.rect(12, 70, 21, 76, '#a8403e'); e.rect(12, 70, 21, 71, '#c8784a')   # Blumentopf
    for (u, v, c) in [(14, 66, '#e88890'), (18, 65, '#ffd61a'), (16, 63, '#c8323a'), (20, 68, '#e88890')]:
        e.set(u, v, c); e.set(u, v + 1, '#3a6a3a'); e.set(u, v + 2, '#3a6a3a')
    for k, c in enumerate(['#c8323a', '#ffd61a', '#2c6ac8', '#3a8a5a']):   # Wimpel
        e.sprite(8 + k * 4, 88, ['ccc', '.c.'], {'c': c})
    linie(e, 6, 87, 24, 87, '#e8dcc8')
    meta = {"dim": {"rand": 0.14}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "flameE", "x": 13, "y": 8, "small": True},
                     {"t": "dust", "n": 10, "phone": 0, "y0": 4, "y1": 96, "speed": 0.7, "dir": 1, "cols": ["#e88890", "#ffd61a", "#b3d8f9", "#f4eee4"]},
                     {"t": "glintAt", "pts": [[96, 34], [80, 55], [112, 55], [30, 14], [166, 88]], "cols": ["#ffffff", "#fff196"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  16) BUEHNE — Bühnenbretter im Scheinwerferkegel mit Spike-Markierungen; Rand: roter Samtvorhang, Kordel, Rampenlichter
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def buehne():
    b = Bild(TW, TH)
    holz = ['#5a3a20', '#4a2e18', '#6e4a2c']
    for i in range(TW // 12):                             # Bretter längs (in y), 12 px breit
        basis = holz[int(hsh(i, 1, 161) * 3)]
        stoss = int(hsh(i, 2, 161) * 50)
        for x in range(i * 12, i * 12 + 12):
            for y in range(TH):
                if x == i * 12 + 11 or (y - stoss) % 50 == 0:
                    c = '#1a100a'
                else:
                    c = basis
                    n = hsh(x, y // 3, 162 + i)
                    if n < 0.1:
                        c = '#3a2412'
                    elif n > 0.94:
                        c = '#8a5e38'
                d = math.hypot((x + 0.5 - 96) / 1.15, y + 0.5 - 50)
                if d < 44 and c != '#1a100a':             # Scheinwerferkegel: innen hell, Saum per Raster
                    if d < 38 or bay(x, y) < (44 - d) / 6:
                        c = {'#5a3a20': '#8a5e38', '#4a2e18': '#6e4a2c', '#6e4a2c': '#a8774a', '#3a2412': '#5a3a20', '#8a5e38': '#c69b62'}.get(c, c)
                b.set(x, y, c)
    for (x, y, c) in [(96, 50, '#ffd61a'), (60, 30, '#e8e8e8'), (132, 30, '#e8e8e8'), (60, 70, '#3fd6e6'), (132, 70, '#3fd6e6')]:   # Spike-Tape
        for k in range(-2, 3):
            b.set(x + k, y + k, c); b.set(x + k, y - k, c)
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 13):                            # Vorhang: Falten als Farbbänder
            f = (u + int(math.sin(v * 0.15) * 1.2)) % 5
            e.set(u, v, ['#5a1420', '#7a1c22', '#a8283a', '#c8323a', '#7a1c22'][f])
        e.set(13, v, '#d1a148' if v % 4 else '#a87a30')    # Goldborte
    for v0 in (24, 74):                                   # Kordel mit Quaste
        linie(e, 0, v0 - 3, 14, v0, '#d1a148'); linie(e, 0, v0 - 2, 14, v0 + 1, '#a87a30')
        e.rect(14, v0 - 1, 17, v0 + 5, '#d1a148'); e.rect(15, v0 + 5, 16, v0 + 7, '#a87a30')
    for v0 in (10, 40, 60, 90):                           # Rampenlichter
        e.rect(19, v0 - 2, 25, v0 + 3, '#2b2b2b'); e.rect(20, v0 - 1, 24, v0 + 2, '#fff196'); e.set(21, v0, '#ffffff')
    meta = {"dim": {"rand": 0.22}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "dust", "n": 18, "phone": 0, "y0": 8, "y1": 92, "speed": 0.3, "dir": 1, "cols": ["#fff196", "#f0d088", "#ffffff"]},
                     {"t": "glintAt", "pts": [[96, 50], [60, 30], [132, 30], [60, 70], [132, 70]], "cols": ["#fff196", "#ffffff"]}]}
    return b, e, meta, {}


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  17) TEPPICH — gemusterter Teppich auf Dielen (Gemeinschaftsräume, Gasthaus); Rand: Kamin mit Feuer, Kissen, Kakaotasse
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def teppich():
    b = Bild(TW, TH)
    for y in range(TH):                                   # Dielen
        for x in range(TW):
            c = '#8a6b47' if hsh(x, y // 3, 171) > 0.12 else '#7d5f3e'
            if x % 16 == 0:
                c = '#3a2412'
            b.set(x, y, c)
    rot, rot2, navy, gold, creme = '#8a2a2a', '#7a2222', '#2a3a5a', '#d1a148', '#e8dcc8'
    X0, X1 = 26, 166
    for y in range(TH):
        for x in range(X0, X1):
            dx = min(x - X0, X1 - 1 - x)
            if dx < 3:
                c = navy
            elif dx < 5:
                c = gold
            elif dx < 11:                                 # Bordüre mit Zickzack
                c = creme if ((y + dx * 2) % 8) < 2 else navy
            elif dx < 13:
                c = gold
            else:
                c = rot2 if hsh(x, y, 172) < bay(x, y) * 0.4 else rot
                for my in (0, 50, 100):                   # Medaillons (in y alle 50 px, nahtlos)
                    r = abs(x + 0.5 - 96) / 34 + abs(y + 0.5 - my) / 22
                    if r < 1:
                        c = navy if r > 0.82 else (gold if r > 0.72 else (creme if r < 0.22 else ('#a8403e' if r < 0.5 else navy)))
                        if 0.5 <= r < 0.72 and (x + y) % 4 == 0:
                            c = gold
            b.set(x, y, c)
        for (x, d) in ((X0 - 1, -1), (X1, 1)):            # Fransen
            if y % 2 == 0:
                b.set(x, y, creme); b.set(x + d, y, creme)
    e = Bild(EW, TH, wrap=True)
    for v in range(TH):
        for u in range(0, 12):
            e.set(u, v, '#8a6b47' if hsh(u, v // 3, 173) > 0.12 else '#7d5f3e')
    e.rect(0, 4, 14, 30, '#8a3434')                       # Kamin aus Ziegeln
    for v in range(4, 30):
        for u in range(0, 14):
            if v % 4 == 0 or (u + (v // 4) * 3) % 7 == 0:
                e.set(u, v, '#5a1a10')
    e.rect(2, 10, 12, 26, '#141414'); e.rect(3, 22, 11, 26, '#3a1a10')
    e.rect(4, 22, 10, 24, '#5a3a1a'); e.set(6, 21, '#ee6428'); e.set(8, 21, '#ffd61a')
    e.rect(0, 30, 16, 32, '#6e6e6e')                      # Kaminsims-Stufe
    e.rect(10, 46, 24, 58, '#3a6a3a'); e.rect(11, 47, 23, 57, '#5a8a5a')   # Kissen
    for (u, v) in [(10, 46), (23, 46), (10, 57), (23, 57)]:
        e.set(u, v, '#d1a148')
    e.ellipse(15, 74, 4, 4, '#e8dcc8'); e.ellipse(15, 74, 2.8, 2.8, '#5b3a1c'); e.rect(19, 73, 22, 76, '#e8dcc8')   # Kakao
    e.set(14, 73, '#f4eee4')
    for k in range(3):
        e.rect(9 + k, 86 - k, 21 + k, 96 - k, '#141414'); e.rect(10 + k, 87 - k, 20 + k, 95 - k, '#8066b2')   # Kartenstapel
    meta = {"dim": {"rand": 0.18}, "ew": EW, "tile": TW, "kampagne": True,
            "anim": [{"t": "flameE", "x": 7, "y": 19},
                     {"t": "sparksE", "n": 2, "x": 7, "y": 16, "rise": 10},
                     {"t": "dust", "n": 12, "phone": 0, "y0": 4, "y1": 96, "speed": 0.3, "dir": 1, "cols": ["#f0d088", "#e8dcc8"]},
                     {"t": "glintAt", "pts": [[96, 50], [96, 0], [40, 30], [152, 70]], "cols": ["#fff196", "#d1a148"]}]}
    return b, e, meta, {}


FELDER = {'schiffsdeck': schiffsdeck, 'dueltisch': dueltisch, 'stranddecke': stranddecke,
          'holoarena': holoarena, 'bettdecke': bettdecke, 'rasen': rasen, 'lagerfeuer': lagerfeuer,
          'heissequelle': heissequelle, 'schwimmbad': schwimmbad, 'vulkan': vulkan, 'gewoelbe': gewoelbe, 'schreibtisch': schreibtisch,
          'klassenzimmer': klassenzimmer, 'werkstatt': werkstatt, 'pflaster': pflaster, 'buehne': buehne, 'teppich': teppich}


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
