# -*- coding: utf-8 -*-
"""Kampagnen-Kampffelder (Pixel Academy): Boden-Kacheln für Duelle der Kampagne backen.

Aufruf:  python3 scripts/kampffelder/kampagne.py [feld …]
Schreibt je Feld nach public/bf/<id>/: bg.png (192×100, nahtlos in x und y), edge_l.png (30×100, Randstück am linken Brettrand,
u = 0 ganz außen; rechts gespiegelt; durchsichtige Pixel zeigen die Kachel), meta.json (Ambient wie bei den neutralen Feldern) und
edge_r.png (dasselbe für den rechten Rand, ebenfalls u = 0 außen: gleiche Anordnung, aber die Körper sind für das Licht von oben links
des BILDES schattiert statt gespiegelt; `meta.edgeR`) und bei Bedarf Puls-Masken (<src>-lit/-half.png). Format und Darstellung: public/app-fx-55.jsx (Kopfkommentar).
Alle Farben stammen aus der 256-Farben-Palette (data/palette.json); eine fremde Farbe bricht das Backen ab.

WIE DIE FELDER GESEHEN WERDEN (im Spiel gemessen, `window.__ppBfMessen`):
  • Desktop (1600×900): die Plane ist geneigt (Homographie). Ferne Zeile (Kachel-y ≈ 0): 1 Kunstpixel ≈ 5,8 × 4,5 Bildschirmpixel, sichtbar x ≈ 6…186;
    nahe Zeile (y ≈ 96): ≈ 8,2 × 9,1 px, sichtbar x ≈ 33…159. Sichtbar ist y ≈ 0…96 — die Kachel erscheint also ziemlich genau EINMAL.
  • Handy (844×390): flach (keine Neigung), 1 Kunstpixel ≈ 4,2 px, sichtbar x ≈ 33…197, y ≈ 2…98.
  • Das Randstück liegt AUF der Plane an fester lokaler x-Position und läuft mit dem Boden in die Flucht: Desktop Kachel-x ≈ 19,5…49,5 (rechts 142,5…172,5),
    Handy 33…63 (rechts 167…197). Fern bleibt auf dem Desktop außen ein Keil bis zum Bildrand (bis ≈ 13,5 px): ihn füllt die ÄUSSERSTE SPALTE (u = 0) des
    Randstücks, waagerecht fortgesetzt — sie muss darum ruhig sein (`aussen`). Nah läuft der Streifen aus dem Bild (unten sind nur u ≳ 13 sichtbar).
  • Zonen (Kachelkoordinaten): Spalten x 32–62, 80–111, 129–159; freie Gassen x 62–80 und 111–129; Mittelband y 45–53; Area-Zonen x 70–83 / 118–132, y 49–68.
Darum: Dielen, Fugen, Bahnen laufen in y (auf den Fluchtpunkt zu); ferne Details (kleines y) sind kräftiger, nichts Feines in waagerechten 1-px-Mustern;
das Emblem sitzt um (96, 50) und ragt in Gassen und Mittelband; ein Kreis in der Kachel erscheint als saubere Ellipse. Licht von oben links.

Felder:  schiffsdeck (Fähre), dueltisch (Spieltisch mit Filzmatte), stranddecke (Decke im Sand), holoarena (Duell-Arena/Dome),
         bettdecke (Quilt auf dem Bett), rasen (Campus-Rasen), lagerfeuer (Bretter am Feuer), heissequelle, schwimmbad, vulkan,
         gewoelbe (Mosaik-Gewölbe/Ruinen), schreibtisch (Bibliothek, Büros), klassenzimmer, werkstatt, pflaster (Hauptstraße/Markt),
         buehne (Theater/Ballsaal), teppich (Gemeinschaftsräume, Gasthaus), dojo (Übungshalle/Turnhalle, zugleich Feld des Tutorials).
Die Zuordnung Szenenbild → Feld steht in academy/src/game-bridge.js (`ARENA_FUER_BG`).
"""
import json
import math
import os
import sys
from PIL import Image

WURZEL = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TW, TH, EW = 192, 100, 30
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
LX = 1          # Lichtrichtung in u: +1 = Licht von kleinen u (linkes Randstück, Kachel); −1 beim Backen des rechten Randstücks (dort liegt u = 0 rechts im Bild)

with open(os.path.join(WURZEL, 'data', 'palette.json'), encoding='utf-8') as fh:
    PALETTE = set(c['hex'].lower() for c in json.load(fh)['farben'])


def F(*farben):
    """Farbreihe dunkel → hell; jede Farbe muss eine Palettenfarbe sein."""
    for c in farben:
        assert c in PALETTE, 'keine Palettenfarbe: ' + c
    return list(farben)


def rgb(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16))


def hsh(a, b, c=0):
    h = (int(a) * 374761393 + int(b) * 668265263 + int(c) * 2147483647) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFFFF) / 4294967296.0


def bay(x, y):
    return (BAYER[int(y) & 3][int(x) & 3] + 0.5) / 16.0


def klemme(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v


def vn(x, y, px, py, seed, wx=TW, wy=TH):
    """Weiches Werterauschen 0…1, periodisch in (wx, wy); Zellgröße ≈ (px, py)."""
    nx, ny = max(1, round(wx / px)), max(1, round(wy / py))
    gx, gy = x * nx / wx, y * ny / wy
    ix, iy = math.floor(gx), math.floor(gy)
    fx, fy = gx - ix, gy - iy
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b = hsh(ix % nx, iy % ny, seed), hsh((ix + 1) % nx, iy % ny, seed)
    c, d = hsh(ix % nx, (iy + 1) % ny, seed), hsh((ix + 1) % nx, (iy + 1) % ny, seed)
    return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy


def ton(reihe, v, x, y, weich=0.3):
    """Wert 0…1 → Farbe der Reihe. `weich` = Breite des Bayer-Übergangs zwischen zwei Stufen (0 = harte Stufen, 1 = voller Dither)."""
    f = klemme(v) * (len(reihe) - 1)
    i = int(f)
    fr = f - i
    if i >= len(reihe) - 1:
        return reihe[-1]
    if weich <= 0:
        return reihe[i + (1 if fr >= 0.5 else 0)]
    return reihe[i + (1 if (fr - 0.5) / weich + 0.5 > bay(x, y) else 0)]


class Bild:
    """Kachel mit Umbruch (wrap) oder Randstück. Merkt je Pixel (Reihe, Wert), damit Schatten/Licht in der Farbreihe des Materials bleiben."""

    def __init__(self, w, h, wrap=True, schatten='#08060c', weich=0.3):
        self.w, self.h, self.wrap, self.sf, self.weich = w, h, wrap, schatten, weich
        self.px = [[None] * w for _ in range(h)]
        self.lv = [[None] * w for _ in range(h)]

    def _xy(self, x, y):
        x, y = int(math.floor(x)), int(math.floor(y)) % self.h
        if self.wrap:
            return x % self.w, y
        return (x, y) if 0 <= x < self.w else None

    def set(self, x, y, c):
        p = self._xy(x, y)
        if p:
            self.px[p[1]][p[0]] = c
            self.lv[p[1]][p[0]] = None

    def t(self, x, y, reihe, v, weich=None):
        p = self._xy(x, y)
        if p:
            self.px[p[1]][p[0]] = ton(reihe, v, p[0], p[1], self.weich if weich is None else weich)
            self.lv[p[1]][p[0]] = (reihe, klemme(v))

    def get(self, x, y):
        p = self._xy(x, y)
        return self.px[p[1]][p[0]] if p else None

    def ab(self, x, y, dv=0.25, weich=None):
        """Abdunkeln (dv > 0) / Aufhellen (dv < 0) in der Farbreihe des Pixels; auf durchsichtigem Rand: Schattenraster in der Schattenfarbe."""
        p = self._xy(x, y)
        if not p:
            return
        l = self.lv[p[1]][p[0]]
        if l:
            self.t(p[0], p[1], l[0], l[1] - dv * 4.0 / max(4, len(l[0])), weich)
        elif self.px[p[1]][p[0]] is None:
            if dv > 0 and (dv >= 0.4 or (p[0] + p[1]) % 2 == 0):
                self.px[p[1]][p[0]] = self.sf
        elif dv > 0 and (p[0] + p[1]) % 2 == 0:
            self.px[p[1]][p[0]] = self.sf

    def rect(self, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1)):
            for x in range(int(x0), int(x1)):
                self.set(x, y, c)

    def rt(self, x0, y0, x1, y1, reihe, v, weich=None):
        for y in range(int(y0), int(y1)):
            for x in range(int(x0), int(x1)):
                self.t(x, y, reihe, v(x, y) if callable(v) else v, weich)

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
                    assert c in PALETTE, 'keine Palettenfarbe: ' + c
                    p[x, y] = rgb(c) + (255,)
        im.save(pfad)


def Rand(schatten):
    return Bild(EW, TH, wrap=False, schatten=schatten)


def Maske():
    return Bild(TW, TH)


# ── Formen ──────────────────────────────────────────────────────────────────────────────────────────────────────────
def in_ell(x, y, cx, cy, rx, ry):
    return ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2


def kreis_px(cx, cy, r):
    for y in range(int(cy - r - 2), int(cy + r + 3)):
        for x in range(int(cx - r - 2), int(cx + r + 3)):
            yield x, y, math.hypot(x + 0.5 - cx, y + 0.5 - cy)


def schatten_ell(b, cx, cy, rx, ry, dv=0.3):
    for y in range(int(cy - ry - 1), int(cy + ry + 2)):
        for x in range(int(cx - rx - 1), int(cx + rx + 2)):
            if in_ell(x, y, cx, cy, rx, ry) <= 1:
                b.ab(x, y, dv)


def schatten_rect(b, x0, y0, x1, y1, dv=0.3):
    for y in range(int(y0), int(y1)):
        for x in range(int(x0), int(x1)):
            b.ab(x, y, dv)


def kiste(b, x0, y0, w, h, reihe, hoch=2, v=0.55, deckel=None):
    """Kasten von oben: Schlagschatten nach rechts unten, Lichtkante oben/links, Schattenkante unten/rechts."""
    if hoch:
        schatten_rect(b, x0 + hoch * LX, y0 + h, x0 + w + hoch * LX, y0 + h + hoch)
        if LX > 0:
            schatten_rect(b, x0 + w, y0 + hoch, x0 + w + hoch, y0 + h)
        else:
            schatten_rect(b, x0 - hoch, y0 + hoch, x0, y0 + h)
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            vv = v
            xl, xd = (x0, x0 + w - 1) if LX > 0 else (x0 + w - 1, x0)
            if y == y0 or x == xl:
                vv = v + 0.3
            if y == y0 + h - 1 or x == xd:
                vv = v - 0.3
            if (x, y) in ((xd, y0), (xl, y0 + h - 1)):
                vv = v
            b.t(x, y, reihe, vv, 0)
    if deckel:
        deckel(b, x0, y0, w, h)


def rund(b, cx, cy, r, reihe, hoch=2, v=0.5, k=0.38, glanz=None, ry=None):
    """Runder Körper von oben (Kuppel/Topf): Licht von oben links, Schlagschatten nach rechts unten."""
    ry = ry or r
    if hoch:
        schatten_ell(b, cx + hoch * LX, cy + hoch, r, ry)
    for y in range(int(cy - ry - 1), int(cy + ry + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            d = in_ell(x, y, cx, cy, r, ry)
            if d <= 1:
                n = -((x + 0.5 - cx) * LX / r + (y + 0.5 - cy) / ry) / 1.414
                b.t(x, y, reihe, v + k * n - (0.12 if d > 0.72 and n < 0.2 else 0), 0.25)
    if glanz:
        b.set(cx - r * 0.4 * LX, cy - ry * 0.4, glanz)


def wulst(b, cx, cy, r_a, r_i, reihe, hoch=2, v=0.5, k=0.4, ry_f=1.0):
    """Ring-Wulst von oben (Rettungsring, Tauschnecke, Schwimmreifen …)."""
    rm, hw = (r_a + r_i) / 2, (r_a - r_i) / 2
    pts = []
    for y in range(int(cy - r_a - 1), int(cy + r_a + 2)):
        for x in range(int(cx - r_a - 1), int(cx + r_a + 2)):
            dx, dy = x + 0.5 - cx, (y + 0.5 - cy) / ry_f
            d = math.hypot(dx, dy)
            if r_i <= d <= r_a:
                pts.append((x, y, dx / d, dy / d, (d - rm) / hw))
    if hoch:
        for x, y, *_ in pts:
            b.ab(x + hoch * LX, y + hoch, 0.3)
    for x, y, nx, ny, tt in pts:
        b.t(x, y, reihe, v - k * tt * (nx * LX + ny) / 1.414 - 0.1 * abs(tt), 0.25)
    return pts


def linie(b, x0, y0, x1, y1, c, dick=1):
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for i in range(n + 1):
        tq = i / max(1, n)
        x, y = x0 + (x1 - x0) * tq, y0 + (y1 - y0) * tq
        for j in range(dick):
            for k2 in range(dick):
                if isinstance(c, tuple):
                    b.t(x + j, y + k2, c[0], c[1], 0)
                else:
                    b.set(x + j, y + k2, c)


def stab(b, x0, y0, x1, y1, reihe, dick=2, hoch=1, v=0.55):
    """Liegender Stab (Stock, Griff, Rohr) mit Schatten und Lichtkante."""
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    steil = abs(y1 - y0) > abs(x1 - x0)
    pts = [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n + 1)]
    if hoch:
        for x, y in pts:
            for j in range(dick):
                b.ab(x + (j if steil else 0) + hoch * LX, y + (0 if steil else j) + hoch, 0.3)
    for x, y in pts:
        for j in range(dick):
            jl = (dick - 1 - j) if (steil and LX < 0) else j
            b.t(x + (j if steil else 0), y + (0 if steil else j), reihe, v + (0.25 if jl == 0 else -0.2 if jl == dick - 1 and dick > 1 else 0), 0)


def ringband(b, cx, cy, r_a, r_i, f, ry_f=1.0):
    """Ringfläche: f(x, y, winkel, t) mit t = 0 (innen) … 1 (außen) setzt selbst."""
    for y in range(int(cy - r_a * ry_f - 1), int(cy + r_a * ry_f + 2)):
        for x in range(int(cx - r_a - 1), int(cx + r_a + 2)):
            dx, dy = x + 0.5 - cx, (y + 0.5 - cy) / ry_f
            d = math.hypot(dx, dy)
            if r_i <= d < r_a:
                f(x, y, math.atan2(dy, dx), (d - r_i) / (r_a - r_i))


def voronoi(cw, ch, seed, w=TW, h=TH, jitter=0.8):
    """Periodische Voronoi-Zellen: liefert f(x, y) → (zelle, abstand_zur_kante, (kx, ky))."""
    nx, ny = max(1, round(w / cw)), max(1, round(h / ch))
    kerne = {}
    for j in range(ny):
        for i in range(nx):
            kerne[(i, j)] = ((i + 0.5 + (hsh(i, j, seed) - 0.5) * jitter) * w / nx, (j + 0.5 + (hsh(i, j, seed + 1) - 0.5) * jitter) * h / ny)

    def f(x, y):
        gi, gj = int(x * nx / w), int(y * ny / h)
        best = []
        for dj in (-1, 0, 1):
            for di in (-1, 0, 1):
                i, j = gi + di, gj + dj
                kx, ky = kerne[(i % nx, j % ny)]
                kx += (i - i % nx) * w / nx
                ky += (j - j % ny) * h / ny
                best.append((math.hypot(x + 0.5 - kx, (y + 0.5 - ky)), (i % nx, j % ny), (kx, ky)))
        best.sort()
        return best[0][1], (best[1][0] - best[0][0]) / 2, best[0][2]
    return f


# ── Materialien ─────────────────────────────────────────────────────────────────────────────────────────────────────
def dielen(b, breite, reihe, seed, fuge, x0=0, x1=None, y0=0, y1=None, v0=0.5, streu=0.14, maser=0.3, stoss=70, astl=0.3, nagel=None, wy=TH):
    """Dielen, die in y laufen (auf den Fluchtpunkt zu): Fuge links, Lichtkante daneben, lange Maserläufe, Stöße mit Nägeln, Astlöcher."""
    x1 = b.w if x1 is None else x1
    y1 = b.h if y1 is None else y1
    for x in range(x0, x1):
        p, lx = (x - x0) // breite, (x - x0) % breite
        grund = v0 + (hsh(p, seed, 1) - 0.5) * 2 * streu
        vers = int(hsh(p, seed, 2) * stoss)
        for y in range(y0, y1):
            if lx == 0:
                b.set(x, y, fuge)
                continue
            seg = (y + vers) // stoss
            v = grund + (hsh(p, seg, seed + 3) - 0.5) * streu
            v += (vn(x * 7.3 + p * 31, y, 3, 26, seed + p, 4096, wy) - 0.5) * maser
            if lx == (1 if LX > 0 else breite - 1):
                v += 0.1
            if lx == (breite - 1 if LX > 0 else 1):
                v -= 0.1
            if (y + vers) % stoss == 0:
                b.set(x, y, fuge)
                continue
            if (y + vers) % stoss == 1:
                v += 0.08
            b.t(x, y, reihe, v)
            if nagel and (y + vers) % stoss in (3, stoss - 3) and lx in (2, breite - 2) and breite >= 6:
                b.set(x, y, nagel)
    for p in range((x1 - x0) // breite):                 # Astlöcher
        if hsh(p, seed, 11) < astl and breite >= 6:
            ax, ay = x0 + p * breite + breite // 2, y0 + 6 + int(hsh(p, seed, 12) * (y1 - y0 - 12))
            for dy in range(-2, 3):
                for dx in range(-1, 2):
                    if abs(dy) == 2 and dx != 0:
                        continue
                    b.ab(ax + dx, ay + dy, 0.3 if (dx, dy) != (0, 0) else 0.6, 0)
            b.ab(ax - 1, ay - 3, -0.15, 0)
            b.ab(ax + 1, ay + 3, -0.15, 0)


def fleck(b, cx, cy, rx, ry, dv, seed, rand=0.35):
    """Weicher, unregelmäßiger Fleck (Abnutzung, Nässe, Licht): dunkelt/hellt in der Farbreihe."""
    for y in range(int(cy - ry - 2), int(cy + ry + 3)):
        for x in range(int(cx - rx - 2), int(cx + rx + 3)):
            d = math.sqrt(in_ell(x, y, cx, cy, rx, ry)) + (vn(x, y, 6, 5, seed) - 0.5) * rand
            if d < 1:
                b.ab(x, y, dv * klemme((1 - d) * 3))


def aussen(e, c):
    """Äußerste Spalte des Randstücks (u = 0): der Renderer setzt sie nach außen fort (Keil bis zum Bildrand) — also ruhig: eine Farbe oder f(v)."""
    for v in range(TH):
        e.set(0, v, c(v) if callable(c) else c)


def lum(bild):
    s, n = 0.0, 0
    for zeile in bild.px:
        for c in zeile:
            if c:
                r, g, bl = rgb(c)
                s += 0.2126 * r + 0.7152 * g + 0.0722 * bl
                n += 1
    return round(s / max(1, n) / 2.55, 1)


def meta(dim, anim, **mehr):
    m = {'dim': {'rand': dim}, 'ew': EW, 'tile': TW, 'kampagne': True}
    m.update(mehr)
    m['anim'] = anim
    return m


def staub(n, cols, speed=0.4, dir=1, y0=4, y1=96):
    return {'t': 'dust', 'n': n, 'phone': 0, 'y0': y0, 'y1': y1, 'speed': speed, 'dir': dir, 'cols': F(*cols)}


def funkeln(pts, cols):
    return {'t': 'glintAt', 'pts': [list(p) for p in pts], 'cols': F(*cols)}


# ── Farbreihen (dunkel → hell) ──────────────────────────────────────────────────────────────────────────────────────
TEAK = F('#3a2412', '#5a341a', '#6b4a2a', '#886c44', '#a89370', '#b29466', '#ccb799')
NUSS = F('#1f0f04', '#27180c', '#3a2412', '#4a2a10', '#5a341a', '#6e4421', '#9d612f')
EICHE = F('#3a2412', '#5a341a', '#6e4421', '#9d612f', '#ca874e', '#e0c085')
BUCHE = F('#886c44', '#b29466', '#ccb799', '#e0c085', '#ebdcc1', '#f7e0b5')
STAHL = F('#1a1a2e', '#282834', '#3e3e51', '#59606e', '#808898', '#9aa3b6', '#a5b0c0', '#d2d2db')
GRAU = F('#141414', '#222222', '#323232', '#535353', '#686868', '#7f7f7f', '#929292', '#a8a8a8', '#b9b9b9', '#d2d2db', '#e6e6e6')
STEIN = F('#282834', '#3e3e51', '#535353', '#686868', '#7f7f7f', '#929292', '#a8a8a8', '#b9b9b9')
GOLD = F('#5a3c14', '#8b5b04', '#c79e05', '#f8ca21', '#ffe469', '#fff196')
MESSING = F('#5a3c14', '#72541d', '#a87c00', '#c79e05', '#e3ce36', '#fbe181')
ROT = F('#2a0404', '#5b0102', '#780000', '#8b0d0d', '#b5171c', '#e73b41', '#fe7476')
WEISS = F('#808898', '#a5b0c0', '#d2d2db', '#e6e6e6', '#ffffff')
CREME = F('#886c44', '#a89370', '#ccb799', '#e2d8cb', '#ebdcc1', '#fff8e8')
BLAU = F('#00213f', '#14285a', '#223962', '#2b457e', '#405f8c', '#4e77ca', '#89abdc', '#b4cff8')
GRUEN = F('#0a1a04', '#18300a', '#2f4e1d', '#3a5a25', '#5b9438', '#80bf59')
FILZ = F('#0f2412', '#1a4128', '#29663f', '#3b9159', '#5bbd7e')
WASSER = F('#00213f', '#14285a', '#223962', '#2f539d', '#4e82cb', '#89abdc', '#b4cff8')
TAU = F('#72541d', '#886c44', '#b29466', '#e0c085', '#f7e0b5')


def farbe_auf(b, x, y, hell, dunkel, schwelle=0.5):
    """Deckfarbe/Stickerei auf Material: nimmt den hellen oder dunklen Farbton je nach Helligkeit des Untergrunds (bleibt so in dessen Licht)."""
    p = b._xy(x, y)
    l = b.lv[p[1]][p[0]] if p else None
    b.set(x, y, hell if (l is None or l[1] >= schwelle) else dunkel)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  1) SCHIFFSDECK — Teakplanken zum Bug hin, aufgemalte Kompassrose; Rand: See, Schanzkleid, Laterne, Tauschnecke, Rettungsring, Poller, Eimer
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def schiffsdeck():
    b = Bild(TW, TH)
    dielen(b, 8, TEAK, 11, '#27180c', v0=0.5, streu=0.07, maser=0.16, stoss=64, astl=0.2, nagel='#3a2412')
    fleck(b, 96, 52, 62, 34, -0.16, 5)                      # ausgetretene, hellere Mitte
    fleck(b, 150, 22, 16, 9, 0.22, 6)                       # nasse Stellen
    fleck(b, 40, 78, 14, 8, 0.22, 7)

    def lack(x, y, seed=3, matt=False):                    # abgenutzte weiße Decksfarbe (fehlt in den Fugen und fleckweise)
        if b.get(x, y) == '#27180c' or vn(x, y, 5, 7, seed) < 0.24:
            return
        b.set(x, y, '#c5b7a0' if matt else '#e2d8cb')

    ringband(b, 96, 50, 29.5, 26.5, lambda x, y, w, t: lack(x, y, 3, t < 0.3))
    for y in range(26, 75):                                # Kompassrose: vier lange und vier kurze Spitzen, je eine Hälfte matt (zweifarbig wie auf Seekarten)
        for x in range(72, 121):
            dx, dy = x + 0.5 - 96, y + 0.5 - 50
            for k in range(8):
                w, lang, breit = k * math.pi / 4, (22 if k % 2 == 0 else 12), (3.4 if k % 2 == 0 else 2.2)
                r, q = dx * math.cos(w) + dy * math.sin(w), -dx * math.sin(w) + dy * math.cos(w)
                if 3.5 < r < lang and abs(q) < breit * min((r - 1) / 4.5, (lang - r) / (lang - 5.5)):
                    lack(x, y, 8, q > 0)
    rund(b, 96, 50, 3, MESSING, hoch=0, v=0.5, glanz='#fbe181')     # Messingscheibe im Mittelpunkt
    for x, y, d in kreis_px(96, 50, 3):
        if 3 <= d < 4:
            b.set(x, y, '#27180c')

    e = Rand('#27180c')
    for v in range(TH):
        for u in range(0, 5):                              # See mit Schaumkante am Rumpf
            w = math.sin((v + u * 2.5 + 3 * math.sin(u * 1.3)) * 2 * math.pi / 12.5)
            e.t(u, v, WASSER, 0.36 + (0.14 if w > 0.75 else -0.1 if w < -0.4 else 0) + (0.5 if u == 4 and (v // 3) % 4 != 1 else 0), 0)
        e.set(5, v, '#12101f')                             # Bordwand
        e.set(6, v, '#1a1a2e')
        for u in range(7, 11):                             # Schanzkleid mit lackiertem Handlauf
            e.t(u, v, EICHE, (0.75, 0.55, 0.42, 0.2)[u - 7] + (hsh(u, v // 5, 5) - 0.5) * 0.08, 0)
        e.ab(11, v, 0.3)                                   # Schatten des Handlaufs auf dem Deck
        if v % 2 == 0:
            e.ab(12, v, 0.3)
    for v in (2, 27, 52, 77):                              # Relingsstützen + Speigatt
        e.rt(6, v, 12, v + 3, STAHL, lambda x, y: 0.5 if y == v else 0.25, 0)
        e.rect(11, v + 9, 13, v + 13, '#12101f')
    # Laterne auf der Reling (Flamme: flameE)
    for x, y, d in kreis_px(9.5, 14.5, 9):                 # Lichtschein auf Deck und Wasser
        if 4 < d < 8.5 and x > 11 and (x + y) % 2 == 0 and d < 8.5 - bay(x, y) * 3:
            e.set(x, y, '#d1a148')
    kiste(e, 6, 11, 7, 7, MESSING, hoch=2, v=0.45)
    e.rect(8, 13, 11, 16, '#ffe469')
    e.set(9, 14, '#fffbd2')
    # Tauschnecke
    for r_a in (7.5, 5.2, 3.0):
        wulst(e, 20.5, 32.5, r_a, r_a - 2.0, TAU, hoch=1 if r_a > 7 else 0, v=0.55, k=0.5)
    e.set(20, 32, '#72541d')
    stab(e, 24, 39, 28, 44, TAU, dick=2, hoch=1)           # loses Ende
    # Rettungsring (rot/weiß)
    pts = wulst(e, 20.5, 57.5, 7.5, 3.5, WEISS, hoch=2, v=0.75, k=0.3)
    for x, y, nx, ny, tt in pts:
        if abs(nx) < 0.38 or abs(ny) < 0.38:
            e.t(x, y, ROT, 0.62 - 0.3 * tt * (nx + ny) / 1.414, 0.25)
    # Doppelpoller mit Leine
    schatten_rect(e, 16, 78, 27, 81, 0.3)
    kiste(e, 15, 74, 11, 4, STAHL, hoch=1, v=0.3)
    rund(e, 17.5, 76, 2.6, STAHL, hoch=1, v=0.55, glanz='#d2d2db')
    rund(e, 23.5, 76, 2.6, STAHL, hoch=1, v=0.55, glanz='#d2d2db')
    stab(e, 23, 79, 13, 88, TAU, dick=1, hoch=1)
    # Eimer mit Wasser
    rund(e, 21, 92, 4.6, EICHE, hoch=2, v=0.5)
    rund(e, 21, 92, 3.2, WASSER, hoch=0, v=0.45, k=0.2, glanz='#b4cff8')
    aussen(e, WASSER[2])
    m = meta(0.16, [{'t': 'flameE', 'x': 9, 'y': 14, 'small': True}, {'t': 'sparksE', 'n': 2, 'x': 9, 'y': 12, 'rise': 10},
                    staub(12, ['#e5f5fa', '#b3d8f9'], 1.0, -1),
                    funkeln([(96, 49), (94, 48), (96, 22), (68, 50), (124, 50), (96, 78)], ['#ffffff', '#fbe181'])])
    return b, e, m, {}


LILA = F('#170b28', '#291f3d', '#401a66', '#58238c', '#7e41ba', '#b38ed7')
KERAMIK = F('#7e7d9b', '#9ba3ca', '#d2d2db', '#e5edfa', '#ffffff')


def stich(b, x, y, i, hell='#c79e05', dunkel='#8b5b04', lang=3):
    """Stickfaden: `lang` Pixel hell, eines dunkel (Einstichstelle), mit feinem Schatten rechts unten."""
    b.ab(x + 1, y + 1, 0.2)
    b.set(x, y, hell if i % (lang + 1) < lang else dunkel)


def becher(e, cx, cy, r, inhalt, reihe=None):
    """Tasse von oben mit Henkel nach rechts unten."""
    reihe = reihe or KERAMIK
    e.t(cx + r + 1, cy + 1, reihe, 0.4, 0)
    e.t(cx + r + 2, cy, reihe, 0.5, 0)
    e.t(cx + r + 1, cy - 1, reihe, 0.6, 0)
    rund(e, cx, cy, r, reihe, hoch=2, v=0.7, k=0.3)
    rund(e, cx, cy, r - 1.4, inhalt, hoch=0, v=0.45, k=-0.25)


def karte(e, x0, y0, reihe=None, w=8, h=11, hoch=1):
    kiste(e, x0, y0, w, h, CREME, hoch=hoch, v=0.85)
    e.rt(x0 + 1, y0 + 1, x0 + w - 1, y0 + h - 1, reihe or BLAU, lambda x, y: 0.5 + (0.12 if (x + y) % 4 == 0 else 0), 0)
    e.t(x0 + w // 2, y0 + h // 2, GOLD, 0.6, 0)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  2) DUELTISCH — Filzmatte mit Flor und gestickter Goldraute; Rand: genähte Lederkante, Nussbaumtisch mit Deckbox, Würfeln, Kerze, Münzen, Tee, Karten
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def dueltisch():
    b = Bild(TW, TH, weich=0.22)
    for y in range(TH):
        for x in range(TW):                                # Flor: große, weich gebürstete Flächen in Strichrichtung (schräg), kein Rauschen
            v = 0.34 + (vn(x + y * 1.92, y, 48, 5, 1) - 0.5) * 0.26 + (vn(x, y, 60, 40, 2) - 0.5) * 0.12
            b.t(x, y, FILZ, v)
    for x in range(TW):                                    # aufgedruckte Linien: Mittellinie, ferne und nahe Grundlinie (fern kräftiger)
        for y in (49, 50):
            b.ab(x, y, -0.3, 0)
        for y in (4, 5, 94):
            b.ab(x, y, -0.3, 0)
    for gx in (71, 120):                                   # Gassenmarken: kurze Doppelstriche zum Fluchtpunkt
        for y in list(range(10, 40)) + list(range(60, 90)):
            if (y // 5) % 2 == 0:
                b.ab(gx, y, -0.3, 0)
    # Emblem: gestickter Goldring, Raute und Kern
    n = [0]

    def faden(x, y, w, t):
        stich(b, x, y, int((w + math.pi) * 14), lang=3)
    for y in range(18, 83):                                # dunkler Filzgrund unter dem Emblem (geprägte Scheibe)
        for x in range(60, 133):
            d = math.hypot(x + 0.5 - 96, y + 0.5 - 50)
            if d < 30.5:
                b.ab(x, y, 0.2 if d > 28.6 else 0, 0)
    ringband(b, 96, 50, 28, 25.6, faden)
    for y in range(30, 71):
        for x in range(70, 123):
            d = abs(x + 0.5 - 96) / 1.25 + abs(y + 0.5 - 50)
            if 14.5 <= d < 17:
                stich(b, x, y, x + y, lang=3)
            elif d < 3.8:
                b.t(x, y, GOLD, 0.55 + (0.3 if (x - 96) + (y - 50) < -2 else -0.2 if (x - 96) + (y - 50) > 2 else 0), 0)
    for (px, py) in ((96, 23), (96, 77), (69, 50), (123, 50)):       # vier Knöpfe auf dem Ring
        rund(b, px, py, 2.2, GOLD, hoch=1, v=0.55)

    e = Rand('#1f0f04')
    dielen(e, 10, NUSS, 31, '#1f0f04', x0=0, x1=20, v0=0.55, streu=0.06, maser=0.14, stoss=400, astl=0.0)
    for v in range(TH):
        e.t(0, v, NUSS, 0.15, 0)                           # Tischkante: Fase
        e.t(1, v, NUSS, 0.3, 0)
        e.t(2, v, NUSS, 0.85, 0)
        e.t(20, v, FILZ, 0.85, 0)                          # Mattenrand: Lichtkante links, Lederband mit Goldnaht
        for u in range(21, 28):
            e.t(u, v, FILZ, 0.02 if u < 27 else 0.2, 0)
        e.t(21, v, FILZ, 0.22, 0)
        if v % 4 < 2:
            e.set(24, v, '#c79e05' if v % 4 == 0 else '#8b5b04')
        e.set(28, v, '#8b5b04' if v % 6 else '#c79e05')
    # Deckbox
    kiste(e, 5, 5, 11, 15, LILA, hoch=3, v=0.5)
    e.rt(6, 9, 15, 10, LILA, 0.15, 0)
    e.rt(9, 8, 12, 12, GOLD, lambda x, y: 0.7 if y < 10 else 0.35, 0)
    # Würfel
    kiste(e, 4, 27, 6, 6, KERAMIK, hoch=2, v=0.75)
    for (dx, dy) in ((1, 1), (4, 4), (1, 4), (4, 1), (2, 2)):
        e.set(4 + dx, 27 + dy, '#1a1a2e')
    e.set(6, 29, '#1a1a2e'); e.set(7, 30, '#ffffff'); e.set(6, 30, '#1a1a2e')
    kiste(e, 12, 31, 6, 6, ROT, hoch=2, v=0.6)
    for (dx, dy) in ((1, 1), (4, 4), (2, 3)):
        e.set(12 + dx, 31 + dy, '#fff8e8')
    # Kerze im Messinghalter (Flamme: flameE)
    for x, y, d in kreis_px(10, 47, 9):
        if 5 < d < 9 - bay(x, y) * 3 and (x + y) % 2 == 0 and 2 < x < 20:
            e.set(x, y, '#9d612f')
    rund(e, 10, 47, 4.6, MESSING, hoch=2, v=0.5)
    rund(e, 10, 47, 2.4, CREME, hoch=0, v=0.85, k=0.15)
    # Münzen
    for (cx, cy) in ((7, 62), (12, 60), (10, 65), (15, 64)):
        rund(e, cx, cy, 2.6, GOLD, hoch=1, v=0.5, glanz='#fff196')
    # Tee
    becher(e, 9, 76, 4.6, F('#4a2a10', '#7d3911', '#bd440f', '#e37435'))
    # Kartenstapel, oberste Karte verrutscht
    karte(e, 4, 86, hoch=2)
    karte(e, 9, 88, hoch=1)
    m = meta(0.2, [{'t': 'flameE', 'x': 10, 'y': 46, 'small': True}, staub(10, ['#a89370', '#c5b7a0'], 0.4, 1),
                   funkeln([(95, 49), (96, 23), (69, 50), (123, 50), (96, 77), (83, 37), (109, 63)], ['#fff196', '#f8ca21'])])
    return b, e, m, {}


SAND = F('#a89370', '#b29466', '#ccb799', '#e0c085', '#ebdcc1', '#f7e0b5', '#fff8e8')
LEINEN = F('#b29466', '#ccb799', '#ebdcc1', '#f7e0b5', '#fff8e8')
KORALLE = F('#9d342f', '#e73b41', '#e94e53', '#ec7f79', '#f0bfbc')
TUERKIS = F('#405f8c', '#66a1a1', '#74b8b8', '#91e6e6', '#b2eeee')
MEER = F('#1788bd', '#07aec5', '#3adfcb', '#7ce9dc', '#b6eff7', '#e5f5fa')


def falten(x, y, seed, nx=5, ny=3, k=1.0):
    """Lichtwert einer zerknitterten Stoffbahn (−1 … +1): Faltenrücken quer zum Licht von oben links, verbogen und stellenweise glatt gezogen.
    Breite helle Rücken, schmale dunkle Täler — als klare Stufen, nicht als Wolken. nx/ny = Faltenzahl je Kachel (nahtlos)."""
    ph = 2 * math.pi * (x * nx / TW + y * ny / TH) + 5.0 * vn(x, y, 50, 34, seed) + 2.0 * vn(x, y, 19, 14, seed + 1)
    s = math.sin(ph)
    glatt = klemme((vn(x, y, 64, 50, seed + 2) - 0.25) * 2.2)
    tal = -1.0 if s < -0.72 else (-0.45 if s < -0.4 else (0.5 if s > 0.55 else 0.0))
    return tal * glatt * k


def sandboden(e, u0, u1, seed, nass=0):
    for v in range(TH):
        for u in range(u0, u1):
            w = math.sin((v + 5 * vn(u, v, 9, 25, seed, 32, TH) + u * 0.45) * 2 * math.pi / 10)      # Windrippel
            e.t(u, v, SAND, 0.56 + (0.14 if w > 0.55 else -0.14 if w < -0.7 else 0) - (0.3 if u < nass else 0), 0)


def ball(e, cx, cy, r, farben):
    """Wasserball: Farbkeile um den Pol, kugelig schattiert."""
    schatten_ell(e, cx + 2 * LX, cy + 2, r, r)
    for x, y, d in kreis_px(cx, cy, r):
        if d <= r:
            w = math.atan2(y + 0.5 - cy + 0.8, x + 0.5 - cx + 0.8)
            reihe = farben[int((w + math.pi) / (2 * math.pi) * 6) % len(farben)]
            n = -((x + 0.5 - cx) * LX + (y + 0.5 - cy)) / r / 1.414
            e.t(x, y, reihe, 0.6 + 0.3 * n - (0.15 if d > r - 1.2 and n < 0.3 else 0), 0.2)
    e.set(cx - 1, cy - 1, '#ffffff')


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  3) STRANDDECKE — gestreifte Decke mit Falten und gestickter Sonne; Rand: Fransen, gerippelter Sand, Brandung, Wasserball, Eimer, Seestern, Sandalen
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def stranddecke():
    b = Bild(TW, TH, weich=0.2)
    for y in range(TH):
        for x in range(TW):
            s = (x + 8) % 48                               # Bahnen laufen in y: breites Leinen, zwei Korallenstreifen, ein blasses Türkisband
            reihe, v0 = (LEINEN, 0.4)
            if 27 <= s < 30 or 43 <= s < 45:
                reihe, v0 = KORALLE, 0.72
            elif 33 <= s < 40:
                reihe, v0 = TUERKIS, 0.7
            b.t(x, y, reihe, v0 + falten(x, y, 3) * 0.3, 0)
    # Emblem: gestickte Sonne (Goldgarn mit dunkler Kontur), Strahlenkranz, Marinefaden-Ring
    ringband(b, 96, 50, 28, 26, lambda x, y, w, t: stich(b, x, y, int((w + math.pi) * 13), '#2b457e', '#89abdc', 3))
    for k in range(12):
        w, lang = k * math.pi / 6 + math.pi / 12, (14 if k % 2 == 0 else 11)
        for r10 in range(75, lang * 10, 4):
            r = r10 / 10
            breit = (1 - (r - 7.5) / (lang - 7.5)) * 2.0
            for s10 in range(int(-breit * 10), int(breit * 10) + 1, 4):
                x, y = 96 + math.cos(w) * r - math.sin(w) * s10 / 10, 50 + math.sin(w) * r + math.cos(w) * s10 / 10
                b.t(x, y, GOLD, 0.45 if s10 <= 0 else 0.25, 0)
    for x, y, d in kreis_px(96, 50, 6):
        if d <= 5:
            n = -((x - 96) + (y - 50)) / 9.9
            b.t(x, y, GOLD, 0.5 + 0.25 * n, 0.2)
        elif d <= 6:
            b.set(x, y, '#8b5b04')

    e = Rand('#886c44')
    sandboden(e, 0, 21, 41, nass=5)
    for v in range(TH):                                    # Brandung außen: Wasser, Schaumkante, nasser Sand
        kante = 2.2 + 1.6 * math.sin(v * 2 * math.pi / 50) + 0.8 * math.sin(v * 2 * math.pi / 20)
        for u in range(0, 5):
            if u < kante - 1:
                e.t(u, v, MEER, 0.3 + 0.12 * u, 0)
            elif u < kante:
                e.set(u, v, '#e5f5fa')
        for u in range(21, 24):                            # Fransen: Büschel alle 3 Zeilen, Schatten darunter
            if v % 3 != 2:
                e.t(u, v, LEINEN, 0.9 if v % 3 == 0 else 0.45, 0)
            elif u > 21:
                e.t(u, v, SAND, 0.3, 0)
            else:
                e.t(u, v, SAND, 0.56, 0)
        e.t(24, v, LEINEN, 1.0, 0)                         # Saum mit Marinenaht
        e.t(25, v, LEINEN, 0.7, 0)
        e.set(26, v, '#2b457e' if v % 4 < 3 else '#89abdc')
        e.t(27, v, LEINEN, 0.7, 0)
    # Fußspuren im Sand
    for (cx, cy) in ((8, 6), (12, 12), (8, 18)):
        for x, y, d in kreis_px(cx, cy, 2.2):
            if d < 2.2:
                e.ab(x, y, 0.22, 0)
        e.ab(cx - 2, cy - 3, 0.22, 0); e.ab(cx, cy - 3, 0.22, 0)
    ball(e, 12, 31, 6.2, [F('#d2d2db', '#e6e6e6', '#ffffff'), KORALLE, F('#d2d2db', '#e6e6e6', '#ffffff'), TUERKIS, F('#d2d2db', '#e6e6e6', '#ffffff'), GOLD[1:5]])
    # Eimer mit Sand und Schaufel
    rund(e, 9, 50, 5.2, KORALLE, hoch=2, v=0.5)
    rund(e, 9, 50, 3.6, SAND, hoch=0, v=0.5, k=-0.25)
    stab(e, 15, 46, 19, 56, TUERKIS, dick=2, hoch=1)
    kiste(e, 17, 56, 5, 5, TUERKIS, hoch=1, v=0.5)
    # Seestern und Muscheln
    e.sprite(5, 64, ['...o...', '...O...', 'ooOOOoo', '.oOOOo.', '..OoO..', '.oO.Oo.', '.o...o.'], {'o': '#e37435', 'O': '#f4ae64'})
    for (dx, dy) in ((1, 1), (-1, 1), (2, 2)):
        e.ab(5 + 3 + dx * 3, 64 + 6 + dy, 0.25, 0)
    e.sprite(14, 68, ['.ww.', 'wWWw', 'wWwW', '.dd.'], {'w': '#fff8e8', 'W': '#f0bfbc', 'd': '#b29466'})
    e.sprite(16, 13, ['.ww', 'wWw', 'dd.'], {'w': '#fff8e8', 'W': '#f0bfbc', 'd': '#b29466'})
    # Sandalen
    for (x0, y0) in ((6, 80), (12, 82)):
        schatten_rect(e, x0 + 1, y0 + 1, x0 + 5, y0 + 11, 0.3)
        for y in range(10):
            for x in range(4):
                if (y in (0, 9)) and x in (0, 3):
                    continue
                e.t(x0 + x, y0 + y, TUERKIS, 0.35 if x == 3 or y == 9 else 0.62, 0)
        e.set(x0 + 1, y0 + 2, '#e73b41'); e.set(x0 + 2, y0 + 2, '#e73b41'); e.set(x0, y0 + 4, '#e73b41'); e.set(x0 + 3, y0 + 4, '#e73b41')
        e.set(x0 + 1, y0 + 3, '#e73b41'); e.set(x0 + 2, y0 + 3, '#9d342f')
    aussen(e, MEER[1])
    m = meta(0.07, [staub(12, ['#fff8e8', '#f7e0b5'], 0.7, 1), funkeln([(95, 49), (93, 47), (96, 30), (76, 50), (116, 50), (96, 70)], ['#ffffff', '#fff196'])])
    return b, e, m, {}


GLAS = F('#08060c', '#12101f', '#00213f', '#1a1a2e', '#14285a', '#223962')
HOLO = F('#00213f', '#02398c', '#0351c9', '#1788bd', '#08d3ef', '#6be9fa', '#b6eff7', '#e5f5fa')


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  4) HOLOARENA — Glasplatte über Leuchtbahnen, Emitterring mit Tiefe im Schein; Rand: Gehäuse, Lichtleiste, Emitter, Pult, Kabel
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def holoarena():
    b = Bild(TW, TH, weich=0.35)
    lit, half = Maske(), Maske()
    for y in range(TH):
        for x in range(TW):
            s = (x - y * 0.55) % 96                        # breite Spiegelungen im Glas, schräg
            v = 0.22 + (0.2 if s < 22 else 0.1 if s < 30 or (40 < s < 44) else 0) + (vn(x, y, 40, 30, 7) - 0.5) * 0.12
            b.t(x, y, GLAS, v)
    for y in range(TH):                                    # Leuchtbahnen: Längsbahnen (zum Fluchtpunkt) hell, Querbahnen gedämpft
        for x in range(TW):
            if x % 24 == 0:
                b.set(x, y, '#02398c')
                if y % 25 in (11, 12, 13):
                    b.set(x, y, '#1788bd')
            elif y % 25 == 0:
                b.set(x, y, '#14285a' if x % 24 not in (1, 23) else '#02398c')
            elif x % 24 in (1, 23) and y % 2 == 0:
                b.ab(x, y, -0.2, 0)
    for gy in range(0, TH, 25):                            # Knoten
        for gx in range(0, TW, 24):
            b.set(gx, gy, '#08d3ef')
            for (dx, dy) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                b.set(gx + dx, gy + dy, '#1788bd')
    # Emitter: dunkle Wanne, Schein mit Tiefe (zum Ring hin heller), Metallfassung
    for x, y, d in kreis_px(96, 50, 33):
        if d < 30:
            tt = d / 30
            v = 0.02 + tt ** 5 * 0.95
            if d < 12:
                v = 0.0
            b.t(x, y, HOLO, v * 0.8, 0.6)
            if d >= 21:
                lit.t(x, y, HOLO, min(1.0, v * 0.8 + 0.2), 0.6)
                half.t(x, y, HOLO, min(1.0, v * 0.8 + 0.1), 0.6)
            if d < 12:
                b.set(x, y, '#08060c')
        elif d < 33:
            nx, ny = (x + 0.5 - 96) / d, (y + 0.5 - 50) / d
            b.t(x, y, STAHL, 0.4 - 0.3 * (nx + ny) / 1.414 + (0.12 if d < 31 else 0), 0)
    for k in range(24):                                    # Segmentfugen der Fassung
        w = k * math.pi / 12 + math.pi / 24
        for r in (30.5, 31.5, 32.5):
            b.set(96 + math.cos(w) * r, 50 + math.sin(w) * r, '#1a1a2e')

    def zeichen(bild, c1, c2):                             # projiziertes Fadenkreuz: Sechseck, Mittelpunkt, vier Pfeilspitzen
        for k in range(6):
            w0, w1 = k * math.pi / 3, (k + 1) * math.pi / 3
            linie(bild, 96 + math.cos(w0) * 8.5, 50 + math.sin(w0) * 8.5, 96 + math.cos(w1) * 8.5, 50 + math.sin(w1) * 8.5, c1)
        bild.rect(95, 49, 97, 51, c2)
        for (dx, dy) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            for i in range(3):
                for j in range(-i, i + 1):
                    bild.set(96 + dx * (14 + i) + (j if dy else 0) - (1 if dx < 0 else 0), 50 + dy * (14 + i) + (j if dx else 0) - (1 if dy < 0 else 0), c1 if i else c2)
    zeichen(b, '#1788bd', '#08d3ef')
    zeichen(half, '#08d3ef', '#6be9fa')
    zeichen(lit, '#6be9fa', '#e5f5fa')

    e = Rand('#08060c')
    for v in range(TH):
        for u in range(0, 5):
            e.t(u, v, STAHL, 0.08 + (0.1 if u == 4 else 0), 0)
        for u in range(5, 9):
            e.t(u, v, STAHL, (0.62, 0.45, 0.4, 0.2)[u - 5], 0)
        if v % 10 == 0:
            e.rt(0, v, 9, v + 1, STAHL, 0.02, 0)
        if v % 10 == 5:
            e.set(2, v, '#3e3e51')
        e.set(9, v, '#1788bd' if (v // 5) % 3 else '#6be9fa')    # Lichtleiste
        e.set(10, v, '#02398c')
        if v % 2 == 0:
            e.set(11, v, '#00213f')
    for cy in (13, 87):                                    # Emitterköpfe
        for x, y, d in kreis_px(19, cy, 9):
            if 6 < d < 9 - bay(x, y) * 3 and (x + y) % 2 == 0:
                e.set(x, y, '#0351c9')
        rund(e, 19, cy, 6, STAHL, hoch=2, v=0.45)
        rund(e, 19, cy, 3.4, HOLO, hoch=0, v=0.6, k=0.25, glanz='#e5f5fa')
    kiste(e, 13, 30, 13, 19, STAHL, hoch=3, v=0.35)        # Steuerpult mit Anzeige
    e.rect(15, 32, 24, 41, '#08060c')
    for i, (lang, c) in enumerate(((7, '#08d3ef'), (4, '#08d3ef'), (6, '#fa6bed'), (3, '#08d3ef'))):
        e.rect(16, 33 + i * 2, 16 + lang, 34 + i * 2, c)
    for i, c in enumerate(('#4ceb70', '#ffd61a', '#e73b41')):
        e.set(15 + i * 3, 44, c); e.set(16 + i * 3, 44, c)
        e.set(15 + i * 3, 45, c); e.set(16 + i * 3, 45, c)
    for v in range(49, 81):                                # Kabel vom Pult zum Emitter
        u = 19 + round(3 * math.sin((v - 49) * 0.32))
        e.ab(u + 1, v + 1, 0.3)
        e.set(u, v, '#282834')
        e.set(u + 1, v, '#3e3e51')
    kiste(e, 14, 58, 6, 9, STAHL, hoch=2, v=0.3)           # Kartenleser
    e.rect(15, 60, 19, 61, '#08d3ef')
    e.rect(15, 63, 19, 65, '#08060c')
    aussen(e, lambda v: STAHL[0])
    m = meta(0.18, [{'t': 'pulse', 'src': 'ring', 'period': 3600},
                    funkeln([(96, 50), (72, 25), (120, 25), (72, 75), (120, 75), (96, 21), (96, 79), (48, 50), (144, 50)], ['#e5f5fa', '#08d3ef']),
                    staub(14, ['#1788bd', '#08d3ef', '#7e41ba'], 0.6, -1)])
    return b, e, m, {'ring-lit': lit, 'ring-half': half}


QUILT_BLAU = F('#14285a', '#223962', '#2b457e', '#405f8c', '#4e77ca', '#89abdc')
QUILT_NACHT = F('#12101f', '#1a1a2e', '#14285a', '#223962', '#2b457e', '#405f8c')
QUILT_ROSE = F('#68332a', '#8e503a', '#b06746', '#c7855b', '#f4ae64')
QUILT_HELL = F('#886c44', '#a89370', '#ccb799', '#e2d8cb', '#fff8e8')
FELL = F('#5a341a', '#6e4421', '#9d612f', '#ca874e', '#e0c085')
ROSA = F('#a60f39', '#ea2f80', '#f174ab', '#f8b4c8', '#fae5eb')


def teddy(e, cx, cy):
    """Teddy von oben, auf dem Rücken: Ohren, Kopf, Bauch, Arme und Beine als Kuppeln."""
    for (dx, dy, r) in ((-3, -8, 1.8), (3, -8, 1.8), (-5, 0, 2.2), (5, 0, 2.2), (-3, 7, 2.4), (3, 7, 2.4)):
        rund(e, cx + dx, cy + dy, r, FELL, hoch=1, v=0.5)
    rund(e, cx, cy + 2, 4.6, FELL, hoch=2, v=0.55)
    rund(e, cx, cy + 2, 2.4, FELL, hoch=0, v=0.85, k=0.2)
    rund(e, cx, cy - 5, 3.6, FELL, hoch=1, v=0.6)
    e.set(cx - 2, cy - 6, '#1f0f04'); e.set(cx + 1, cy - 6, '#1f0f04')
    e.t(cx - 1, cy - 4, FELL, 1.0, 0); e.t(cx, cy - 4, FELL, 1.0, 0); e.set(cx - 1, cy - 5, '#1f0f04')


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  5) BETTDECKE — gesteppter Quilt („Reise um die Welt“: Rautenringe um einen gestickten Stern), bauschig, mit Falten; fern die Kissen und der
#     umgeschlagene Saum. Rand: herabhängende Decke, Bettkante, Dielen mit Nachttisch und Lampe, Pantoffeln, Buch, Teddy
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def bettdecke():
    b = Bild(TW, TH, weich=0.25)
    ringe = [QUILT_HELL, QUILT_ROSE, QUILT_BLAU, QUILT_HELL, QUILT_BLAU]
    for y in range(TH):
        for x in range(TW):
            a, q = (x + 0.5 - 96) / 8.0, (y + 0.5 - 50) / 6.25
            gu, gv = (a + q) / 2 + 0.5, (a - q) / 2 + 0.5
            i, j = math.floor(gu), math.floor(gv)
            fu, fv = gu - i, gv - j
            ring = max(abs(i), abs(j))
            if ring < len(ringe):
                reihe, v0 = ringe[ring], (0.62 if ringe[ring] is QUILT_HELL else 0.55)
            else:
                reihe, v0 = (QUILT_BLAU, 0.5) if (i + j) % 2 == 0 else (QUILT_NACHT, 0.62)
            v = v0 + ((0.5 - fu) + (0.5 - fv)) * 0.2          # jede Raute ist ein Polster: oben links hell, unten rechts dunkel
            v += falten(x, y, 9, nx=4, ny=3) * 0.22
            if fu < 0.07 or fv < 0.07:                      # Steppnaht
                v -= 0.3
            b.t(x, y, reihe, v)
    # Emblem im mittleren Polster: gestickter Stern
    for y in range(42, 59):
        for x in range(84, 109):
            dx, dy = abs(x + 0.5 - 96), abs(y + 0.5 - 50)
            if (dx * dy < 3.2 and dx < 10.5 and dy < 7.5) or dx + dy < 4.2:           # langer Vierstrahl …
                b.set(x, y, '#c79e05' if (x - 96) + (y - 50) > 0 else '#f8ca21')
            elif abs(dx - dy) < 0.9 and dx < 4.6:                                      # … mit kurzen Diagonalstrahlen
                b.set(x, y, '#c79e05')
    # ferne Kante: Kissen (kräftig, weil die fernen Zeilen gestaucht sind), ihr Schatten und der umgeschlagene Saum
    for x in range(TW):
        lx = (x - 32) % 64
        kante = 9.2 - 2.2 * (abs(lx - 32) / 32) ** 6       # Kissen: unten leicht gerundet
        for y in range(0, 16):
            if y < kante and 1 <= lx < 63:
                n = (0.5 - lx / 64) * 0.5 + (0.5 - y / 9) * 0.5
                kn = 0.1 * math.sin(lx * 0.5 + y * 0.9)    # Knautschfalten
                b.t(x, y, WEISS, 0.72 + n * 0.45 + kn - (0.25 if y > kante - 1.5 else 0), 0.25)
            elif y < 11:
                b.t(x, y, QUILT_NACHT, 0.2 if y < 9.5 else 0.4, 0.4)
            elif y < 15:                                   # Saum: helles Laken mit Zierstreifen
                b.t(x, y, WEISS, (0.95, 0.8, 0.8, 0.55)[y - 11] + falten(x, y, 12, nx=8, ny=5) * 0.1, 0)
                if y == 13:
                    b.t(x, y, QUILT_BLAU, 0.75, 0)
            elif y == 15:
                b.ab(x, y, 0.3, 0)

    e = Rand('#1f0f04')
    dielen(e, 7, EICHE, 51, '#27180c', x0=0, x1=21, v0=0.42, streu=0.06, maser=0.12, stoss=58, astl=0.0)
    for v in range(TH):
        e.t(18, v, EICHE, 0.08, 0)                         # Schatten unter dem Überhang
        if v % 2:
            e.t(17, v, EICHE, 0.12, 0)
        hang = math.sin(v * 2 * math.pi / 25) * 0.5 + math.sin(v * 2 * math.pi / 9) * 0.2      # herabhängende Decke: Faltenwurf
        for u in range(19, 24):
            e.t(u, v, QUILT_BLAU, 0.22 + (u - 19) * 0.07 + hang * 0.14, 0.3)
        e.t(24, v, QUILT_HELL, 0.75 + hang * 0.1, 0)       # Paspel an der Bettkante
        e.t(25, v, QUILT_BLAU, 0.3, 0)
    for y in range(0, 15):                                 # Kopfteil (fern)
        for u in range(15, 26):
            e.t(u, y, EICHE, 0.55 if y < 13 else 0.2, 0)
        e.t(15, y, EICHE, 0.8, 0)
    schatten_rect(e, 15, 15, 19, 17, 0.4)
    # Nachttisch mit Lampe und Wecker
    kiste(e, 2, 3, 12, 22, EICHE, hoch=3, v=0.62)
    for x, y, d in kreis_px(7.5, 10.5, 8):
        if d < 8 and e.get(x, y) and 1 < x < 14 and y > 2 and d > 4.5 and (x + y) % 2 == 0:
            e.set(x, y, '#fbc86a')
    rund(e, 7.5, 10.5, 4.6, CREME, hoch=1, v=0.8, k=0.2)
    rund(e, 7.5, 10.5, 1.6, GOLD, hoch=0, v=0.9, k=0.1)
    rund(e, 9, 20, 2.6, ROT, hoch=1, v=0.6)
    e.set(8, 19, '#ffffff'); e.set(9, 19, '#ffffff'); e.set(8, 20, '#ffffff'); e.set(9, 20, '#1a1a2e')
    # Pantoffeln
    for (x0, y0) in ((3, 36), (9, 38)):
        schatten_rect(e, x0 + 1, y0 + 2, x0 + 6, y0 + 11, 0.3)
        rund(e, x0 + 2.5, y0 + 4.5, 2.6, ROSA, hoch=0, v=0.6, ry=4.6)
        rund(e, x0 + 2.5, y0 + 6.5, 1.5, ROSA, hoch=0, v=0.15, k=-0.1, ry=2.2)
    # aufgeschlagenes Buch
    kiste(e, 3, 54, 13, 10, ROT, hoch=1, v=0.45)
    e.rt(4, 55, 15, 63, CREME, lambda x, y: 0.95 if x < 9 else 0.8, 0)
    for y in (57, 59, 61):
        e.rt(5, y, 8, y + 1, CREME, 0.3, 0)
        e.rt(11, y, 14, y + 1, CREME, 0.3, 0)
    e.rt(9, 55, 10, 63, CREME, 0.4, 0)
    teddy(e, 9, 80)
    m = meta(0.22, [staub(10, ['#fff8e8', '#c5b7a0'], 0.3, 1), funkeln([(96, 50), (93, 48), (99, 52), (96, 44), (96, 56)], ['#fff196', '#ffffff'])])
    return b, e, m, {}


HECKE = F('#0a1a04', '#18300a', '#2f4e1d', '#3a5a25', '#5b9438')
KORB = F('#5a3c14', '#886c44', '#b29466', '#e0c085')


def bluemchen(b, x, y, c='#ffffff', m='#ffd61a'):
    for (dx, dy) in ((0, -1), (-1, 0), (1, 0), (0, 1)):
        b.set(x + dx, y + dy, c)
    b.set(x, y, m)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  6) RASEN — gemähte Bahnen zum Fluchtpunkt, Gänseblümchen, Klee, ausgetretene Mitte mit Kreidekreis; Rand: Hecke, Kantsteine, Picknickkorb, Blumen, Ball
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def rasen():
    b = Bild(TW, TH, weich=0.3)
    G1 = F('#2f4e1d', '#3a5a25', '#5b9438', '#5b9438', '#80bf59')        # Bahn gegen den Strich (satt)
    G2 = F('#3a5a25', '#5b9438', '#5b9438', '#80bf59', '#80bf59')        # Bahn mit dem Strich (heller: mehr Halmspitzen im Licht)
    for y in range(TH):
        for x in range(TW):
            bahn = ((x + 12) // 24) % 2
            v = 0.5 + (vn(x, y, 30, 22, 2) - 0.5) * 0.16
            h = hsh(x, y // 2, 3 + bahn)                    # Halme: kurze senkrechte Striche (2 px), in der hellen Bahn hell, in der dunklen dunkel
            if bahn:
                v += 0.28 if h > 0.74 else 0
            else:
                v -= 0.28 if h > 0.9 else 0
            if (x + 12) % 24 == 0 and hsh(x, y, 5) > 0.4:
                v -= 0.2                                   # Bahnkante
            b.t(x, y, G2 if bahn else G1, v, 0)
    for k in range(7):                                     # Kleeflecken
        cx, cy = hsh(k, 1, 31) * TW, hsh(k, 2, 31) * TH
        if math.hypot(cx - 96, (cy - 50) * 1.5) < 44:
            continue
        for x, y, d in kreis_px(cx, cy, 5):
            if d < 3 + hsh(x, y, 32) * 2.5 and hsh(x, y, 33) > 0.35:
                b.set(x, y, '#3b9159' if hsh(x, y, 34) > 0.3 else '#29663f')
    # ausgetretene Mitte: trockenes Gras, in der Mitte Erde
    DUERR = F('#886c44', '#b29466', '#80bf59', '#5b9438')
    for y in range(26, 75):
        for x in range(56, 137):
            d = math.sqrt(in_ell(x, y, 96, 50, 36, 21))
            kahl = vn(x, y, 4, 3, 9) + (1 - d) * 0.42      # viele kleine kahle Stellen, zur Mitte hin dichter
            if d < 1 and kahl > 0.88:
                b.set(x, y, '#b29466' if kahl < 1.0 else '#886c44')
            elif d < 1 and kahl > 0.74:
                b.set(x, y, '#80bf59')
    # Emblem: Kreidelinien wie auf einem Spielfeld — dicker Kreis (im Gras ausgefranst), Mittellinie, Anstoßpunkt
    def kreide(x, y, seed=13):
        if hsh(x, y, seed) > 0.14:
            b.set(x, y, '#ffffff' if hsh(x, y, seed + 1) > 0.3 else '#e5fae7')
    ringband(b, 96, 50, 28.5, 26, lambda x, y, w, t: kreide(x, y))
    for x in range(TW):
        if abs(x - 96) > 28:
            kreide(x, 49, 15); kreide(x, 50, 15)
    for x, y, d in kreis_px(96, 50, 2.6):
        if d < 2.6:
            kreide(x, y, 17)
    for k in range(34):                                    # Gänseblümchen und Butterblumen, in Grüppchen, nicht im Kreis
        gx, gy = hsh(k // 3, 4, 41) * TW + (hsh(k, 5, 41) - 0.5) * 12, hsh(k // 3, 6, 41) * TH + (hsh(k, 7, 41) - 0.5) * 9
        if math.hypot(gx - 96, gy - 50) < 33 or abs(gy - 49.5) < 3:
            continue
        if k % 5 == 0:
            b.set(gx, gy, '#ffd61a'); b.set(gx + 1, gy, '#f8ca21')
        else:
            bluemchen(b, int(gx), int(gy))

    e = Rand('#18300a')
    for v in range(TH):                                    # Hecke: buschige Kuppen, von links oben beleuchtet
        for u in range(0, 8):
            k = v // 9 + (u // 4) * 7
            cx, cy = (u // 4) * 4 + 2 + (hsh(k, 1, 61) - 0.5) * 2, (v // 9) * 9 + 4.5 + ((u // 4) % 2) * 4
            n = -((u - cx) + ((v - cy + 4.5) % 9 - 4.5)) / 5
            e.t(u, v, HECKE, 0.5 + n * 0.4 + (hsh(u, v, 62) - 0.5) * 0.3, 0)
        e.t(8, v, HECKE, 0.05, 0)
        for u in range(9, 13):                             # Kantsteine
            s = (v + 3) % 11
            e.t(u, v, STEIN, 0.05 if s == 0 else (0.85 if u == 9 or s == 1 else 0.45 if u == 12 or s == 10 else 0.65), 0)
        e.ab(13, v, 0.3)
    # Blumen an der Kante
    for i, (u, v, c) in enumerate(((16, 5, '#e73b41'), (19, 9, '#ffd61a'), (15, 12, '#f174ab'), (17, 52, '#e73b41'), (15, 57, '#b278ed'), (20, 58, '#ffd61a'), (16, 95, '#f174ab'), (20, 92, '#e73b41'))):
        e.ab(u + 1, v + 2, 0.4); e.ab(u + 2, v + 2, 0.4)
        e.set(u, v + 2, '#18300a'); e.set(u + 1, v + 1, '#2f4e1d'); e.set(u - 1, v + 1, '#3a5a25')
        bluemchen(e, u, v, c, '#fff196')
    # Picknickkorb mit Tuch, daneben Thermoskanne und Äpfel
    kiste(e, 14, 20, 13, 16, KORB, hoch=3, v=0.5)
    for y in range(21, 35):
        for x in range(15, 26):
            e.t(x, y, KORB, 0.62 if ((x // 2) + (y // 2)) % 2 else 0.38, 0)       # Flechtwerk
    for y in range(22, 30):
        for x in range(17, 26):
            if x - 17 + (y - 22) < 12:
                e.t(x, y, ROT if ((x // 2) + (y // 2)) % 2 else WEISS, 0.7, 0)        # kariertes Tuch
    e.rt(14, 27, 27, 28, KORB, 0.1, 0)
    rund(e, 17, 42, 2.8, ROT, hoch=1, v=0.6, glanz='#fe7476')
    rund(e, 22, 44, 2.6, F('#3a5a25', '#5b9438', '#80bf59', '#cbff66'), hoch=1, v=0.55)
    e.set(17, 40, '#3a2412'); e.set(22, 42, '#3a2412')
    # Fußball
    schatten_ell(e, 21, 74, 5.5, 5.5)
    for x, y, d in kreis_px(19, 72, 5.5):
        if d <= 5.5:
            n = -((x + 0.5 - 19) + (y + 0.5 - 72)) / 7.8
            fleck_ = (int((x - 19 + 9) / 3.2) + int((y - 72 + 9) / 3.2)) % 2 == 0 and d < 4.8
            e.t(x, y, WEISS, (0.25 if fleck_ else 0.9) + n * 0.25 - (0.2 if d > 4.3 and n < 0 else 0), 0)
    # Gießkanne
    rund(e, 19, 84, 4.2, F('#1788bd', '#399edf', '#77c8ee', '#b4dff8'), hoch=2, v=0.5)
    rund(e, 19, 84, 2.6, WASSER, hoch=0, v=0.35, k=0.15)
    stab(e, 23, 82, 27, 79, F('#1788bd', '#399edf', '#77c8ee'), dick=2, hoch=1)
    aussen(e, HECKE[1])
    m = meta(0.12, [staub(10, ['#fff8e8', '#f8f8bd', '#cbff66'], 0.5, 1), funkeln([(96, 50), (70, 34), (122, 66), (40, 20), (150, 80)], ['#ffffff', '#fff196'])])
    return b, e, m, {}


BOHLE = F('#1f0f04', '#27180c', '#3a2412', '#5a341a', '#6e4421', '#9d612f', '#ca874e')
ERDE = F('#08060c', '#1f0f04', '#27180c', '#3a2412', '#4a2a10', '#5a3c14')
LAVA = F('#3a0000', '#780000', '#b62600', '#ee6428', '#ff9b3a', '#ffc61c', '#fff196')
RINDE = F('#1f0f04', '#27180c', '#3a2412', '#5a341a', '#784437')


def klotz(e, x0, y0, lang, dick, quer=True):
    """Holzscheit von oben (liegender Zylinder) mit Rinde und hellen Schnittflächen."""
    w, h = (lang, dick) if quer else (dick, lang)
    schatten_rect(e, x0 + LX, y0 + h, x0 + w + LX, y0 + h + 1, 0.4)
    schatten_rect(e, (x0 + w) if LX > 0 else x0 - 1, y0 + 1, (x0 + w + 1) if LX > 0 else x0, y0 + h, 0.4)
    for y in range(h):
        for x in range(w):
            q = (y if quer else x) / max(1, dick - 1)
            l = x if quer else y
            if l in (0, lang - 1):
                e.t(x0 + x, y0 + y, EICHE, 0.75 - q * 0.3, 0)
            else:
                e.t(x0 + x, y0 + y, RINDE, 0.85 - q * 0.6 + (hsh(x0 + x, y0 + y, 3) - 0.5) * 0.25, 0)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  7) LAGERFEUER — rohe Bohlen im Feuerschein, eingebranntes Flammenzeichen; Rand: Nachtboden, Feuerstelle im Steinkreis, Scheite, Kessel, Sitzstamm
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def lagerfeuer():
    b = Bild(TW, TH, weich=0.3)
    dielen(b, 12, BOHLE, 71, '#08060c', v0=0.7, streu=0.06, maser=0.16, stoss=83, astl=0.5, nagel='#1f0f04')
    for y in range(TH):
        for x in range(TW):
            if x % 12 == 11:
                b.ab(x, y, 0.2, 0)                         # breite, dunkle Spalten zwischen den Bohlen
            b.ab(x, y, -0.16 * (abs(x - 96) / 96) ** 1.5)  # Feuerschein von beiden Seiten
    fleck(b, 150, 70, 9, 6, 0.4, 3)                        # Brandflecken
    fleck(b, 44, 24, 7, 5, 0.4, 4)
    # Emblem: eingebrannter Ring mit Flammenzeichen (verkohlt, mit Glutpunkten: glintAt)
    ringband(b, 96, 50, 28, 25, lambda x, y, w, t: b.ab(x, y, 0.5 if 0.2 < t < 0.8 else 0.3, 0))
    flamme = ['......#......', '.....##......', '.....###.....', '....####.....', '...#####..#..', '...######.#..', '..#######.##.', '..##########.',
              '.####.######.', '.###...#####.', '.###...#####.', '.####..####..', '..#########..', '...#######...', '.....###.....']
    for j, z in enumerate(flamme):
        for i, ch in enumerate(z):
            if ch == '#':
                b.ab(90 + i, 42 + j, 0.55, 0)

    e = Rand('#08060c')
    for v in range(TH):
        for u in range(EW):
            d = math.hypot(u - 12, v - 50)
            schein = klemme(1 - d / 26) ** 1.4
            e.t(u, v, ERDE, 0.3 + schein * 0.75 + (vn(u, v, 5, 5, 81, 30, TH) - 0.5) * 0.2, 0.5)
    for k in range(16):                                    # Grasbüschel im Dunkeln
        u, v = int(hsh(k, 1, 82) * 28), int(hsh(k, 2, 82) * TH)
        if math.hypot(u - 12, v - 50) > 15:
            e.set(u, v, '#18300a'); e.set(u + 1, v - 1, '#2f4e1d'); e.set(u - 1, v - 1, '#18300a')
    # Feuerstelle: Asche, Glut, gekreuzte Scheite, Steinkreis (Flammen: flameE)
    rund(e, 12, 50, 7.5, F('#141414', '#222222', '#323232'), hoch=0, v=0.5, k=0.1)
    rund(e, 12, 50, 4.2, LAVA, hoch=0, v=0.6, k=-0.25)
    stab(e, 6, 46, 18, 54, RINDE, dick=2, hoch=0, v=0.5)
    stab(e, 6, 55, 17, 45, RINDE, dick=2, hoch=0, v=0.6)
    e.set(12, 50, '#fff196'); e.set(11, 49, '#ffc61c'); e.set(13, 51, '#ffc61c'); e.set(10, 52, '#ee6428'); e.set(14, 48, '#ee6428')
    for k in range(10):
        w = k * 2 * math.pi / 10 + 0.3
        rund(e, 12 + math.cos(w) * 9.3, 50 + math.sin(w) * 9.3, 2.5 + hsh(k, 3, 83) * 0.6, STEIN, hoch=1, v=0.42 - 0.22 * (math.cos(w) + math.sin(w)) / 1.4, k=-0.3)
    # Holzvorrat
    klotz(e, 3, 5, 14, 4)
    klotz(e, 5, 10, 14, 4)
    klotz(e, 4, 15, 13, 4)
    klotz(e, 8, 8, 12, 3)
    # Kessel
    rund(e, 21, 30, 4.4, F('#141414', '#222222', '#323232', '#535353', '#686868'), hoch=2, v=0.5)
    rund(e, 21, 30, 2.8, F('#4a2a10', '#7d3911', '#bd440f'), hoch=0, v=0.4, k=-0.2)
    # Stock mit Marshmallow
    stab(e, 18, 60, 27, 69, RINDE, dick=1, hoch=1, v=0.8)
    e.set(17, 59, '#fff8e8'); e.set(18, 59, '#fff8e8'); e.set(17, 60, '#ebdcc1'); e.set(18, 60, '#fff8e8')
    # Sitzstamm
    klotz(e, 5, 72, 22, 8, quer=False)
    for y in (78, 85, 90):
        e.rt(6, y, 12, y + 1, RINDE, 0.1, 0)
    aussen(e, ERDE[1])
    m = meta(0.2, [{'t': 'flameE', 'x': 12, 'y': 49}, {'t': 'flameE', 'x': 9, 'y': 52, 'small': True}, {'t': 'sparksE', 'n': 5, 'x': 12, 'y': 47, 'rise': 24},
                   staub(14, ['#ffd61a', '#ee6428', '#f29a3e'], 0.8, -1),
                   funkeln([(96, 44), (93, 53), (99, 55), (96, 23), (70, 50), (122, 50), (96, 77), (150, 70), (44, 24)], ['#ffd61a', '#ee6428'])])
    return b, e, m, {}


FELS = F('#3e3e51', '#535353', '#686868', '#7f7f7f', '#929292', '#a8a8a8', '#b9b9b9')
QUELLE = F('#405f8c', '#66a1a1', '#74b8b8', '#91e6e6', '#b2eeee', '#e5f5fa')


def platten(b, vo, reihe, seed, fuge, v0=0.5, streu=0.12, moos=None, w=TW):
    """Natursteinplatten aus Voronoi-Zellen: jede Platte mit eigenem Ton, Lichtkante oben links, Schattenkante unten rechts, dunkle Fuge."""
    for y in range(b.h):
        for x in range(b.w):
            z, d, (kx, ky) = vo(x, y)
            if d < 0.75:
                c = fuge
                if moos and vn(x, y, 14, 12, seed + 5, w) > 0.62:
                    c = moos
                b.set(x, y, c)
                continue
            v = v0 + (hsh(z[0], z[1], seed) - 0.5) * 2 * streu + (vn(x, y, 7, 6, seed + 1, w) - 0.5) * 0.12
            if d < 1.9:                                    # Fase: je nachdem, auf welcher Seite der Platte der Pixel liegt
                v += 0.16 if (x - kx) + (y - ky) < 0 else -0.16
            b.t(x, y, reihe, v)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  8) HEISSEQUELLE — nasse Natursteinplatten, Kiesel-Einlage mit Quellenzeichen; Rand: dampfendes Becken, Uferfelsen, Zuber, Handtuch, Steinlaterne, Bambusrohr
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def heissequelle():
    b = Bild(TW, TH, weich=0.25)
    platten(b, voronoi(30, 25, 91), FELS, 92, '#282834', v0=0.56, streu=0.1, moos='#3a5a25')
    for (cx, cy, rx, ry, s) in ((40, 30, 15, 8, 1), (150, 64, 17, 9, 2), (112, 86, 12, 6, 3), (70, 10, 12, 5, 4)):      # nasse Stellen mit Glanzlicht
        fleck(b, cx, cy, rx, ry, 0.22, s)
        for i in range(4):
            b.ab(cx - rx * 0.4 + i * 2, cy - ry * 0.35, -0.5, 0)
    # Emblem: Kieselband (hell/dunkel) und Quellenzeichen aus rotem Stein
    def kiesel(x, y, w, t):
        k = int((w + math.pi) * 28 / (2 * math.pi))
        dunkel = k % 2 == 0
        b.t(x, y, STAHL if dunkel else WEISS, (0.3 if dunkel else 0.7) + (0.15 if t < 0.5 else -0.1), 0)
        if abs(((w + math.pi) * 28 / (2 * math.pi)) % 1 - 0.5) > 0.42:
            b.set(x, y, '#282834')
    ringband(b, 96, 50, 29, 25.5, kiesel)
    TON = F('#68332a', '#9d342f', '#b06746', '#c7855b')
    for y in range(34, 68):
        for x in range(78, 115):
            dx, dy = x + 0.5 - 96, y + 0.5 - 50
            schale = 0.80 <= in_ell(x, y, 96, 52, 13, 10) <= 1.25 and dy > 2
            dampf = any(abs(dx - sx - 1.6 * math.sin((dy + 14) * 0.62)) < 1.3 and -13 < dy < (3 if sx else 5) for sx in (-6, 0, 6))
            if schale or dampf:
                b.t(x, y, TON, 0.55 + (0.2 if hsh(x // 2, y // 2, 7) > 0.5 else -0.1), 0)

    e = Rand('#282834')
    for v in range(TH):
        ufer = 13 + 2.5 * math.sin(v * 2 * math.pi / 50 + 1) + 1.2 * math.sin(v * 2 * math.pi / 14.3)
        for u in range(0, 20):
            if u < ufer:
                w = math.sin((math.hypot(u + 6, (v - 50) * 0.45) * 1.25) + 2 * vn(u, v, 8, 9, 95, 30, TH))
                e.t(u, v, QUELLE, 0.42 + (0.2 if w > 0.72 else -0.14 if w < -0.75 else 0) - (0.2 if u > ufer - 2 else 0), 0)
    for k in range(13):                                    # Uferfelsen
        v = k * TH / 13 + hsh(k, 4, 97) * 3
        u = 13 + 2.5 * math.sin(v * 2 * math.pi / 50 + 1) + 1.2 * math.sin(v * 2 * math.pi / 14.3) + hsh(k, 5, 97) * 2
        rund(e, u, v, 3.2 + hsh(k, 6, 97) * 1.6, FELS, hoch=2, v=0.36 + hsh(k, 7, 97) * 0.2, k=0.42, ry=2.8 + hsh(k, 8, 97) * 1.4)
    # Zuber mit Schöpfkelle
    rund(e, 23, 16, 4.8, EICHE, hoch=2, v=0.5)
    rund(e, 23, 16, 3.3, QUELLE, hoch=0, v=0.6, k=0.15)
    stab(e, 20, 20, 26, 27, EICHE, dick=1, hoch=1, v=0.7)
    # gefaltetes Handtuch
    kiste(e, 20, 38, 8, 12, WEISS, hoch=1, v=0.75)
    e.rt(21, 41, 27, 43, TUERKIS, 0.6, 0)
    e.rt(20, 44, 28, 45, WEISS, 0.4, 0)
    # Steinlaterne (Flamme: flameE)
    kiste(e, 20, 59, 7, 7, FELS, hoch=2, v=0.5)
    e.rect(22, 61, 25, 64, '#ffe469')
    # Bambusrohr mit Wasserstrahl
    stab(e, 9, 80, 25, 80, F('#3a5a25', '#5b9438', '#80bf59', '#cbff66'), dick=2, hoch=1)
    for u in (13, 18, 22):
        e.set(u, 80, '#3a5a25'); e.set(u, 81, '#2f4e1d')
    e.set(8, 80, '#e5f5fa'); e.set(8, 81, '#e5f5fa'); e.set(7, 82, '#e5f5fa'); e.set(6, 81, '#b2eeee'); e.set(8, 83, '#b2eeee')
    # Holzsandalen
    for x0 in (20, 24):
        kiste(e, x0, 89 + (x0 - 20) // 4, 3, 7, EICHE, hoch=1, v=0.6)
        e.set(x0 + 1, 91 + (x0 - 20) // 4, '#b5171c')
    aussen(e, QUELLE[2])
    m = meta(0.1, [{'t': 'flameE', 'x': 23, 'y': 62, 'small': True}, staub(20, ['#e5f5fa', '#b2eeee', '#ffffff'], 0.5, 1),
                    funkeln([(34, 27), (143, 61), (107, 84), (66, 8), (96, 38), (96, 62)], ['#ffffff', '#e5f5fa'])])
    return b, e, m, {}


BECKEN = F('#2f539d', '#4e82cb', '#399edf', '#77c8ee', '#b3e8f9', '#e5f5fa')


def kaustik(seed):
    """Lichtnetz auf dem Beckenboden: Kanten eines verzerrten Zellnetzes."""
    vo = voronoi(32, 25, seed, jitter=0.95)

    def f(x, y):
        xx = x + 2.2 * math.sin(y * 2 * math.pi / 25 + seed)
        yy = y + 1.8 * math.sin(x * 2 * math.pi / 32 + seed * 2)
        return vo(xx % TW, yy % TH)[1]
    return f


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
#  9) SCHWIMMBAD — Beckenboden unter Wasser: Fliesen, Bahnlinien, Mosaikring mit Welle, Lichtnetz (pulsiert); Rand: Beckenrand mit Leiter,
#     Rettungsring, Handtuch, Badelatschen, Quietscheente im Wasser
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def schwimmbad():
    b = Bild(TW, TH, weich=0.25)
    k1, k2 = kaustik(3), kaustik(8)
    lit, half = Maske(), Maske()
    fugen_y = (0, 12, 25, 37, 50, 62, 75, 87)
    for y in range(TH):
        for x in range(TW):
            xx = x + round(1.1 * math.sin(y * 2 * math.pi / 25 + x * 2 * math.pi * 3 / TW))        # Lichtbrechung: Fugen und Linien schlingern leicht
            yy = y + round(0.9 * math.sin(x * 2 * math.pi / 32))
            v = 0.6 + (vn(x, y, 48, 34, 5) - 0.5) * 0.14
            d = math.hypot(xx + 0.5 - 96, yy + 0.5 - 50)
            fuge = xx % 12 == 0 or (yy % TH) in fugen_y
            if fuge:
                v -= 0.2
            bahn = (xx % 96) in (22, 23, 24, 25) and d > 33                         # Bahnlinien bei x 70…73 und 118…121 (in den Gassen)
            if bahn or 26 <= d < 29.5:
                v = 0.06 if not fuge else 0.2
            elif 23.5 <= d < 24.5:
                v = 0.2
            welle = d < 21 and any(abs((yy - 50 - off) - 2.6 * math.sin((xx - 96) * 0.42)) < 1.3 and abs(xx - 96) < 15 - abs(off) * 0.6 for off in (-6, 0, 6))
            if welle:
                v = 0.12
            b.t(x, y, BECKEN, v)
            dunkel = v < 0.3
            c = k1(x, y)
            if c < 0.6 and not dunkel:
                b.t(x, y, BECKEN, 0.84 if c > 0.22 else 1.0, 0)
            c2 = k2(x, y)
            if c2 < 0.6:
                lit.t(x, y, BECKEN, 0.5 if dunkel else (0.84 if c2 > 0.22 else 1.0), 0)
                if c2 < 0.3:
                    half.t(x, y, BECKEN, 0.5 if dunkel else 0.84, 0)

    e = Rand('#2f539d')
    PLATTE = F('#b29466', '#ccb799', '#e2d8cb', '#ebdcc1', '#fff8e8')
    for v in range(TH):
        for u in range(0, 17):                             # Umgang: rutschfeste Platten
            fu = u % 6 == 4 or v % 12 == 6
            e.t(u, v, PLATTE, 0.3 if fu else 0.62 + (0.1 if (u % 6 == 5 or v % 12 == 7) else 0), 0)
        for u in range(17, 23):                            # Beckenrandstein: Wulst
            e.t(u, v, WEISS, (0.75, 1.0, 1.0, 0.8, 0.55, 0.3)[u - 17] - (0.3 if v % 25 == 12 else 0), 0)
        e.set(23, v, '#2f539d')                            # Schatten der Wand im Wasser
        e.set(24, v, '#4e82cb' if v % 2 else '#2f539d')
        if (v // 3) % 4 == 0:
            e.set(25, v, '#e5f5fa')                        # Wellenschlag an der Wand
    for (cu, cv) in ((6, 44), (9, 49), (6, 54), (10, 97), (7, 2)):       # nasse Fußabdrücke
        for x, y, d in kreis_px(cu, cv, 1.8):
            if d < 1.8:
                e.ab(x, y, 0.2, 0)
    # Rettungsring
    pts = wulst(e, 8.5, 13.5, 7.0, 3.2, WEISS, hoch=2, v=0.78, k=0.3)
    for x, y, nx, ny, tt in pts:
        if abs(nx) < 0.38 or abs(ny) < 0.38:
            e.t(x, y, ROT, 0.62 - 0.3 * tt * (nx + ny) / 1.414, 0.25)
    # Leiter: zwei Chromholme über den Rand ins Wasser, Stufen unter Wasser
    for y in (33, 38):
        e.rt(25, y, 30, y + 1, BECKEN, 0.2, 0)
    for y in (29, 42):
        stab(e, 12, y, 26, y, STAHL, dick=2, hoch=1, v=0.75)
        rund(e, 12, y + 1, 1.8, STAHL, hoch=1, v=0.6)
    # Handtuch
    kiste(e, 3, 58, 11, 17, TUERKIS, hoch=1, v=0.72)
    for y in range(59, 74):
        if (y - 59) % 5 < 2:
            e.rt(4, y, 13, y + 1, WEISS, 0.95, 0)
    e.rt(3, 66, 14, 67, TUERKIS, 0.3, 0)
    # Badelatschen
    for (x0, y0) in ((4, 82), (9, 83)):
        schatten_rect(e, x0 + 1, y0 + 1, x0 + 5, y0 + 10, 0.3)
        e.rt(x0, y0, x0 + 4, y0 + 9, GOLD, lambda x, y: 0.75 if x < x0 + 3 else 0.5, 0)
        e.rt(x0, y0 + 2, x0 + 4, y0 + 4, BLAU, 0.6, 0)
    # Quietscheente
    for x, y, d in kreis_px(26, 89, 5):
        if 3.6 < d < 4.6 and x >= 23:
            e.set(x, y, '#b3e8f9')
    rund(e, 26, 90, 2.6, GOLD, hoch=0, v=0.7)
    rund(e, 26, 87.5, 1.7, GOLD, hoch=0, v=0.8)
    e.set(26, 85, '#ee6428'); e.set(25, 87, '#1a1a2e')
    m = meta(0.07, [{'t': 'pulse', 'src': 'kaustik', 'period': 2600}, staub(8, ['#ffffff', '#e5f5fa'], 0.4, 1),
                    funkeln([(96, 50), (60, 30), (132, 30), (60, 70), (132, 70), (96, 12), (96, 88)], ['#ffffff', '#e5f5fa'])])
    return b, e, m, {'kaustik-lit': lit, 'kaustik-half': half}


BASALT = F('#08060c', '#141414', '#222222', '#282834', '#323232', '#3e3e51', '#535353')


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 10) VULKAN — Basaltschollen mit glühenden Rissen (pulsieren), in den Fels geschnittener Glutring mit Schlot; Rand: Lavastrom, Uferbrocken im
#     Glutlicht, Feuerschlote, Obsidian, Knochen
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def vulkan():
    b = Bild(TW, TH, weich=0.3)
    lit, half = Maske(), Maske()
    vo = voronoi(30, 25, 101)

    def glut(x, y, v):
        b.t(x, y, LAVA, v, 0.3)
        lit.t(x, y, LAVA, v + 0.14, 0.3)
        half.t(x, y, LAVA, v + 0.07, 0.3)

    for y in range(TH):
        for x in range(TW):
            z, d, (kx, ky) = vo(x, y)
            breit = 0.3 + 1.1 * vn(x, y, 22, 18, 102) ** 1.5
            hitze = vn(x, y, 32, 25, 103)
            r = math.hypot(x + 0.5 - 96, y + 0.5 - 50)
            if r < 31:
                breit *= 0.5                               # im Ring sind die Risse fein
            if d < breit and hitze > 0.5:
                glut(x, y, 0.12 + (1 - d / breit) * 0.45 * (hitze + 0.2) + (hitze - 0.5) * 0.3)
                continue
            v = 0.5 + (hsh(z[0], z[1], 104) - 0.5) * 0.3 + (vn(x, y, 6, 5, 105) - 0.5) * 0.14
            v += klemme(-((x - kx) + (y - ky)) / 26, -0.14, 0.14)             # Scholle: links oben im Licht
            if d < breit:
                v = 0.05                                   # erkalteter Riss
            elif d < breit + 1.2 and hitze > 0.5:
                b.set(x, y, '#5b0102' if d < breit + 0.6 and hitze > 0.62 else '#3a0000')      # Glutsaum auf der Schollenkante
                continue
            b.t(x, y, BASALT, v)
    # Emblem: Glutrinne als Ring, vier Stichkanäle, Schlot in der Mitte
    for x, y, r in kreis_px(96, 50, 31):
        dx, dy = x + 0.5 - 96, y + 0.5 - 50
        kanal = (abs(dx) < 1.2 or abs(dy) < 1.2) and 6 <= r < 14
        if 26 <= r < 29 or kanal or r < 4:
            glut(x, y, 0.4 + (0.2 if 27 <= r < 28 or r < 2.5 else 0) + (vn(x, y, 9, 9, 106) - 0.5) * 0.3)
        elif 29 <= r < 30.2 or 24.8 <= r < 26 or 4 <= r < 5.2 or ((abs(dx) < 2.3 or abs(dy) < 2.3) and 5 <= r < 15):
            b.t(x, y, BASALT, 0.72 if (dx + dy < 0) == (r > 27) else 0.12, 0)        # geschnittene Kante: Licht-/Schattenseite der Rinne

    e = Rand('#08060c')
    for v in range(TH):
        ufer = 10 + 2.2 * math.sin(v * 2 * math.pi / 33.3) + 1.5 * math.sin(v * 2 * math.pi / 12.5 + 2)
        for u in range(0, 16):
            if u < ufer:
                fl = math.sin((v * 0.5 + 2.2 * math.sin(u * 0.9 + v * 0.05)) + u * 0.4)
                kruste = vn(u, v * 0.6, 4, 7, 107, 30, TH)
                if kruste > 0.68:
                    e.t(u, v, BASALT, 0.3 + (kruste - 0.68) * 1.2, 0)
                elif kruste > 0.62:
                    e.set(u, v, '#780000')
                else:
                    e.t(u, v, LAVA, 0.62 + fl * 0.16 - (0.25 if u > ufer - 1.5 else 0) + (0.12 if u < 2 else 0), 0.3)
            elif u < ufer + 2:
                e.set(u, v, '#3a0000' if u < ufer + 1 else '#2a0404')
    for k in range(12):                                    # Uferbrocken: zur Lava hin angeglüht
        v = k * TH / 12 + hsh(k, 1, 108) * 4
        u = 11.5 + 2.2 * math.sin(v * 2 * math.pi / 33.3) + 1.5 * math.sin(v * 2 * math.pi / 12.5 + 2) + hsh(k, 2, 108) * 3
        r = 2.4 + hsh(k, 3, 108) * 2
        rund(e, u, v, r, BASALT, hoch=2, v=0.42, k=0.3, ry=r * 0.85)
        for dy in range(-int(r), int(r) + 1):
            xx = u - math.sqrt(max(0, r * r - dy * dy / 0.72))
            if abs(dy) < r * 0.7:
                e.set(xx, v + dy, '#b62600' if abs(dy) < r * 0.4 else '#780000')
    # Feuerschlote (Flammen: flameE)
    for (cu, cv, r) in ((20, 30, 4.5), (22, 78, 3.2)):
        rund(e, cu, cv, r + 1.5, BASALT, hoch=2, v=0.45)
        rund(e, cu, cv, r - 0.8, LAVA, hoch=0, v=0.65, k=-0.25)
    # Obsidian-Splitter
    OBS = F('#170b28', '#291f3d', '#401a66', '#7e41ba', '#d6bbf1')
    for (x0, y0) in ((19, 10), (24, 52), (18, 94)):
        e.ab(x0 + 3, y0 + 5, 0.5); e.ab(x0 + 4, y0 + 5, 0.5); e.ab(x0 + 4, y0 + 4, 0.5)
        e.sprite(x0, y0, ['.a...', 'abc..', 'abbc.', '.abcd', '..acd', '...d.'], {'a': OBS[4], 'b': OBS[3], 'c': OBS[2], 'd': OBS[1]})
    # Knochen
    e.sprite(17, 62, ['w.w....', '.ww....', '..ww...', '...ww..', '....www', '....w.w'], {'w': '#e2d8cb'})
    e.ab(20, 67, 0.5); e.ab(22, 68, 0.5)
    e.sprite(22, 40, ['.www.', 'wwwww', 'wdwdw', '.www.', '.w.w.'], {'w': '#e2d8cb', 'd': '#141414'})
    aussen(e, LAVA[3])
    m = meta(0.14, [{'t': 'pulse', 'src': 'lava', 'period': 2800}, {'t': 'flameE', 'x': 20, 'y': 29}, {'t': 'flameE', 'x': 22, 'y': 77, 'small': True},
                   {'t': 'sparksE', 'n': 5, 'x': 20, 'y': 27, 'rise': 26}, staub(20, ['#ffd61a', '#ee6428', '#b21a29'], 0.9, -1),
                   funkeln([(96, 50), (96, 22), (68, 50), (124, 50), (96, 78)], ['#fff196', '#ff9b3a'])])
    return b, e, m, {'lava-lit': lit, 'lava-half': half}


OCKER = F('#5a3c14', '#6b4a2a', '#886c44', '#a89370', '#b29466', '#ccb799')
LAPIS = F('#14285a', '#223962', '#2b457e', '#405f8c', '#4e77ca')
ZIEGEL = F('#4b1021', '#68332a', '#9d342f', '#b06746', '#c7855b')
BEIN = F('#a89370', '#ccb799', '#e2d8cb', '#fff8e8')
MOERTEL = '#27180c'
FUGE_HELL = '#6b4a2a'


def tessera(b, x, y, reihe, v, pitch=4, seed=0):
    """Mosaikstein: 3×3 mit Mörtelfuge; je Stein leicht anderer Ton, obere linke Ecke im Licht."""
    cx, cy = x // pitch, y // pitch
    if x % pitch == pitch - 1 or y % pitch == pitch - 1:
        b.set(x, y, FUGE_HELL)
        return
    vv = v + (hsh(cx, cy, 111 + seed) - 0.5) * 0.16
    if x % pitch == 0 and y % pitch == 0:
        vv += 0.14
    b.t(x, y, reihe, vv, 0)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 11) GEWÖLBE — antiker Mosaikboden aus Steinchen: Rautengitter, Rosette mit Lapisband, Fehlstellen; Rand: Mauerfuß, Mäanderband, Säulenbasis,
#     Amphore, Feuerschale, Schutt und Münzen
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def gewoelbe():
    b = Bild(TW, TH, weich=0)
    for y in range(TH):
        for x in range(TW):
            cx, cy = x // 4, y // 4
            dx, dy = cx + 0.5 - 24, cy + 0.5 - 12.5
            r, w = math.hypot(dx, dy), math.atan2(dy, dx)
            reihe, v = OCKER, 0.62
            if (cx + cy) % 12 == 0 or (cx - cy) % 12 == 0:                     # Rautengitter aus dunklen Steinchen
                v = 0.38
            if ((cx + cy) % 12 == 6 and (cx - cy) % 12 == 6):                  # Rautenmitten: Ziegelpunkt
                reihe, v = ZIEGEL, 0.6
            blatt = 2.4 + 2.9 * abs(math.cos(w * 4)) ** 1.2                     # Rosette mit acht Blättern
            if r < 8.2:
                reihe, v = BEIN, 0.3
                if r >= 7.2:
                    reihe, v = LAPIS, 0.5
                elif r >= 6.2:
                    reihe, v = (ZIEGEL, 0.62) if int((w + math.pi) * 16 / (2 * math.pi)) % 2 else (BEIN, 0.45)
                elif r < 1.6:
                    reihe, v = GOLD, 0.5
                elif r < blatt:
                    reihe, v = (LAPIS, 0.55 + (blatt - r) * 0.05) if r > blatt - 1.3 else (ZIEGEL, 0.55)
            elif r < 9.2:
                v = 0.3
            fehl = vn(cx, cy, 7, 5, 112, 48, 25)                                # Fehlstellen: nackter Mörtel, am Rand lose Steinchen
            if fehl > 0.88 and r > 9.5:
                b.set(x, y, MOERTEL if hsh(x // 2, y // 2, 113) > 0.2 else '#3a2412')
                continue
            tessera(b, x, y, reihe, v - (0.12 if fehl > 0.8 else 0))
    for i in range(46):                                    # Riss
        x, y = 30 + i, 70 - i * 0.42 + 2 * math.sin(i * 0.5)
        if math.hypot(x - 96, y - 50) > 36:
            b.set(x, y, MOERTEL)

    e = Rand('#1f0f04')
    MAUER = F('#12101f', '#1a1a2e', '#282834', '#3e3e51', '#535353', '#686868')
    for v in range(TH):
        for u in range(0, 8):                              # Mauerfuß aus Quadern
            s = (v + (u // 8) * 9) % 20
            e.t(u, v, MAUER, 0.1 if s == 0 else 0.5 + (hsh(u // 8, v // 20, 114) - 0.5) * 0.2 + (0.2 if s == 1 else 0) - (0.2 if u == 7 else 0), 0)
            if vn(u, v, 5, 9, 115, 30, TH) > 0.74:
                e.set(u, v, '#2f4e1d' if hsh(u, v, 116) > 0.4 else '#18300a')
        e.ab(8, v, 0.5)
        e.ab(9, v, 0.3)
        for u in range(22, 30):                            # Mäanderband aus Steinchen (Raster 2 px)
            gu, gv = (u - 22) // 2, (v // 2) % 8
            muster = ['1111', '1000', '1011', '1010', '1010', '1110', '0000', '1111'][gv][gu] == '1'
            e.t(u, v, LAPIS if muster else BEIN, (0.4 if muster else 0.6) + (hsh(u // 2, v // 2, 117) - 0.5) * 0.2, 0)
        e.set(21, v, MOERTEL)
    # Säulenbasis: Plinthe und kannelierte Trommel
    kiste(e, 3, 6, 16, 16, FELS, hoch=3, v=0.55)
    rund(e, 11, 14, 6.5, FELS, hoch=0, v=0.6, k=0.35)
    for k in range(12):
        w = k * math.pi / 6
        for r in (3.5, 4.5, 5.5):
            e.ab(11 + math.cos(w) * r, 14 + math.sin(w) * r, 0.2, 0)
    rund(e, 11, 14, 2.6, FELS, hoch=0, v=0.3, k=0.15)
    # Amphore, umgestürzt
    rund(e, 12, 42, 4.8, ZIEGEL, hoch=2, v=0.6, ry=6.5)
    rund(e, 12, 34.5, 2.4, ZIEGEL, hoch=1, v=0.5)
    rund(e, 12, 34.5, 1.3, F('#1f0f04', '#27180c'), hoch=0, v=0.3, k=0)
    e.rt(8, 41, 17, 42, LAPIS, 0.6, 0)
    # Feuerschale (Flamme: flameE)
    rund(e, 12, 63, 6, MESSING, hoch=3, v=0.35)
    rund(e, 12, 63, 4.2, LAVA, hoch=0, v=0.5, k=-0.2)
    # Schutt
    for (u, v, r) in ((15, 78, 2.6), (11, 81, 1.8), (17, 83, 1.5), (13, 76, 1.2)):
        rund(e, u, v, r, FELS, hoch=1, v=0.5)
    # Münzen
    for (u, v) in ((12, 92), (15, 94), (17, 91), (13, 96)):
        rund(e, u, v, 1.7, GOLD, hoch=1, v=0.55)
    aussen(e, lambda v: '#1a1a2e' if v % 20 == 0 else '#3e3e51')
    m = meta(0.2, [{'t': 'flameE', 'x': 12, 'y': 62}, {'t': 'sparksE', 'n': 3, 'x': 12, 'y': 60, 'rise': 16}, staub(12, ['#ccb799', '#e2d8cb'], 0.3, 1),
                   funkeln([(97, 51), (96, 22), (68, 50), (124, 50), (96, 78), (74, 26), (122, 74)], ['#fff196', '#ffe469'])])
    return b, e, m, {}


LEDER = F('#2a0404', '#3a0000', '#520a0c', '#5b0102', '#6a1c14', '#8b0d0d')


def blatt_papier(e, x0, y0, w=9, h=12, zeilen=True, hoch=1):
    kiste(e, x0, y0, w, h, CREME, hoch=hoch, v=0.85)
    if zeilen:
        for y in range(y0 + 2, y0 + h - 2, 2):
            e.rt(x0 + 2, y, x0 + w - 2 - (y % 3), y + 1, STAHL, 0.6, 0)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 12) SCHREIBTISCH — lederne Schreibunterlage mit Goldprägung (Buch im Kranz), Tintenklecks, Tassenrand; Rand: Nussbaumplatte mit Tintenfass und
#     Feder, Briefen mit Siegel, Bankerlampe, Bücherstapel
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def schreibtisch():
    b = Bild(TW, TH, weich=0.3)
    for y in range(TH):
        for x in range(TW):                                # genarbtes Leder: weiche Wolken + feine Narbung
            v = 0.72 + (vn(x, y, 22, 16, 121) - 0.5) * 0.3 + (vn(x, y, 3, 3, 122) - 0.5) * 0.12
            b.t(x, y, LEDER, v)
    for x in range(TW):                                    # Goldprägung: Zierlinien an der fernen (kräftig) und nahen Kante
        for (y, c) in ((4, '#c79e05'), (5, '#8b5b04'), (8, '#8b5b04'), (93, '#8b5b04'), (95, '#c79e05')):
            b.set(x, y, c)
        if x % 8 < 2:
            b.set(x, 8, '#c79e05'); b.set(x, 93, '#c79e05')
    # Emblem: geprägter Doppelring mit Blattkranz, darin ein aufgeschlagenes Buch
    def gold(x, y, w, t):
        b.ab(x + 1, y + 1, 0.3, 0)
        b.set(x, y, '#c79e05' if t > 0.4 or t < 0.0 else '#8b5b04')
    ringband(b, 96, 50, 29, 27, gold)
    ringband(b, 96, 50, 22.8, 22, lambda x, y, w, t: b.set(x, y, '#8b5b04'))
    for k in range(20):                                    # Blätter zwischen den Ringen
        w = k * 2 * math.pi / 20
        cx, cy = 96 + math.cos(w) * 24.8, 50 + math.sin(w) * 24.8
        for i in range(-1, 2):
            b.set(cx + math.cos(w + 1.0) * i * 1.2, cy + math.sin(w + 1.0) * i * 1.2, '#c79e05' if i < 1 else '#8b5b04')
    buch = ['..aaaaaa..aaaaaa..', '.abbbbbba.bbbbbbba', 'abbbbbbbbabbbbbbbba', 'abbccccbbabbccccbba', 'abbbbbbbbabbbbbbbba', 'abbcccbbbabbcccbbba',
            'abbbbbbbbabbbbbbbba', 'abbccccbbabbccccbba', 'abbbbbbbbabbbbbbbba', '.aaaaaaa.a.aaaaaaa.', '.........a.........']
    for j, z in enumerate(buch):
        for i, ch in enumerate(z):
            if ch == 'a':
                b.set(87 + i, 45 + j, '#c79e05')
            elif ch == 'c':
                b.set(87 + i, 45 + j, '#8b5b04')
            elif ch == 'b':
                b.ab(87 + i, 45 + j, 0.25, 0)
    # Tintenklecks und Tassenrand in den Gassen
    for x, y, d in kreis_px(121, 27, 6):
        if d < 3.2 + 1.6 * vn(x, y, 3, 3, 123) or (d < 6 and hsh(x, y, 124) > 0.93):
            b.set(x, y, '#12101f')
    b.set(120, 26, '#405f8c'); b.set(121, 26, '#2b457e')
    ringband(b, 70, 74, 6.5, 5.3, lambda x, y, w, t: b.ab(x, y, 0.3 if hsh(x, y, 125) > 0.15 else 0, 0))

    e = Rand('#1f0f04')
    dielen(e, 11, NUSS, 126, '#1f0f04', x0=0, x1=22, v0=0.6, streu=0.05, maser=0.14, stoss=400, astl=0.0)
    for v in range(TH):
        e.t(0, v, NUSS, 0.15, 0)
        e.t(1, v, NUSS, 0.3, 0)
        e.t(2, v, NUSS, 0.9, 0)
        e.t(21, v, LEDER, 1.0, 0)                          # Rand der Unterlage: Lichtkante, dunkles Lederband, Goldlinie
        for u in range(22, 27):
            e.t(u, v, LEDER, 0.25, 0)
        e.set(24, v, '#c79e05' if v % 3 else '#8b5b04')
        e.t(27, v, LEDER, 0.5, 0)
    # Tintenfass und Feder
    kiste(e, 4, 5, 9, 9, STAHL, hoch=2, v=0.3)
    rund(e, 8.5, 9.5, 3, F('#08060c', '#12101f', '#223962'), hoch=0, v=0.3, k=-0.3, glanz='#89abdc')
    for i in range(16):                                    # Feder: Kiel und Fahne
        x, y = 7 + i * 0.75, 17 + i
        e.ab(x + 2, y + 2, 0.3)
    for i in range(16):
        x, y = 7 + i * 0.75, 17 + i
        if i > 3:
            br = 1 + (2 if 6 < i < 14 else 1)
            for j in range(-br, br + 1):
                e.t(x + j, y - j * 0.5, WEISS, 0.95 if j < 0 else 0.6, 0)
        e.t(x, y, CREME, 0.5, 0)
    e.set(6, 16, '#12101f')
    # Briefe mit Siegel
    blatt_papier(e, 9, 38, 10, 13)
    blatt_papier(e, 5, 41, 10, 13)
    blatt_papier(e, 7, 46, 11, 9, zeilen=False)
    linie(e, 7, 46, 12, 50, '#ccb799'); linie(e, 17, 46, 12, 50, '#ccb799')
    rund(e, 12, 51, 1.8, ROT, hoch=0, v=0.7)
    # Bankerlampe: Messingfuß, grüner Schirm, Lichtkegel auf dem Holz
    for y in range(58, 76):
        for x in range(3, 20):
            if in_ell(x, y, 11, 67, 8.5, 9) < 1 and (x + y) % 2 == 0:
                e.t(x, y, NUSS, 1.0, 0)
    rund(e, 6, 67, 2.6, MESSING, hoch=1, v=0.55)
    kiste(e, 8, 61, 7, 13, FILZ, hoch=3, v=0.7)
    e.rt(9, 62, 10, 73, FILZ, 1.0, 0)
    e.rt(8, 66, 9, 69, MESSING, 0.8, 0)
    # Bücherstapel
    kiste(e, 4, 80, 13, 16, BLAU, hoch=3, v=0.45)
    e.rt(15, 81, 16, 95, CREME, 0.7, 0)
    kiste(e, 6, 78, 11, 14, ROT, hoch=2, v=0.5)
    e.rt(15, 79, 16, 91, CREME, 0.8, 0)
    e.rt(8, 81, 14, 82, GOLD, 0.5, 0)
    e.rt(8, 88, 14, 89, GOLD, 0.5, 0)
    m = meta(0.22, [staub(10, ['#e0c085', '#ebdcc1'], 0.3, 1), funkeln([(96, 21), (96, 79), (67, 50), (125, 50), (96, 45), (40, 4), (150, 4)], ['#fff196', '#f8ca21'])])
    return b, e, m, {}


LINO = F('#3e3e51', '#59606e', '#808898', '#9aa3b6', '#a5b0c0')
APFELGRUEN = F('#3a5a25', '#5b9438', '#80bf59', '#cbff66')


def stift(b, x0, y0, lang, c1='#ffd61a', c2='#c79e05'):
    """Bleistift, liegt in x-Richtung: Radiergummi, Zwinge, Schaft, Spitze."""
    for i in range(lang):
        if i < 2:
            o, u = '#f174ab', '#ea2f80'
        elif i == 2:
            o, u = '#a8a8a8', '#7f7f7f'
        elif i < lang - 3:
            o, u = c1, c2
        else:
            o, u = '#f7e0b5', '#ccb799'
        b.set(x0 + i, y0, o)
        b.set(x0 + i, y0 + 1, u)
    b.set(x0 + lang - 1, y0, '#323232'); b.set(x0 + lang - 1, y0 + 1, '#323232')


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 13) KLASSENZIMMER — zusammengeschobene Schultische aus heller Buche: Stiftrille, Kritzeleien, Tintenfleck, mit Kugelschreiber gezogener
#     Winkelmesser-Kreis; Rand: Linoleum, Stuhl, Schulranzen, Papierflieger, Bücher, Apfel, Globus
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def klassenzimmer():
    b = Bild(TW, TH, weich=0.25)
    for y in range(TH):
        for x in range(TW):
            t_i, lx = (x + 24) // 48, (x + 24) % 48        # Tischfugen bei x = 24 + 48k (72 und 120 liegen in den Gassen), Reihenfuge im Mittelband
            ly = y % 50
            v = 0.47 + (hsh(t_i, y // 50, 131) - 0.5) * 0.08 + (vn(x, y, 2, 30, 132) - 0.5) * 0.1
            if lx == 0 or ly == 49:
                b.t(x, y, BUCHE, 0.0, 0)                   # Spalt zwischen den Tischen
                continue
            if lx == 1 or ly == 0:
                v += 0.25                                  # Kantenumleimer im Licht
            if lx == 47 or ly == 48:
                v -= 0.2
            if ly in (5, 6):                               # Stiftrille (fern am Tisch; kräftig)
                v -= 0.3 if ly == 5 else 0.12
            if ly == 7:
                v += 0.15
            b.t(x, y, BUCHE, v)
    stift(b, 44, 5, 15)
    stift(b, 130, 55, 13, '#e73b41', '#b5171c')
    b.rect(113, 55, 118, 57, '#e5edfa'); b.rect(113, 55, 115, 57, '#4e77ca')       # Radiergummi in der Rille
    # Kritzeleien: eingeritzt (dunkel) und Kugelschreiber (blau)
    kr = lambda pts, c: [b.set(px, py, c) for (px, py) in pts]
    kr([(64, 22), (65, 21), (66, 22), (67, 21), (68, 22), (68, 23), (67, 24), (66, 25), (65, 24), (64, 23)], '#886c44')       # Herz
    for i in range(9):                                     # Käsekästchen
        kr([(116 + i, 76), (116 + i, 79), (119, 73 + i), (122, 73 + i)], '#886c44')
    kr([(117, 74), (118, 75), (117, 75), (120, 77), (121, 78), (120, 78), (121, 77)], '#4e77ca')
    kr([(160, 20), (161, 21), (162, 22), (163, 21), (164, 20), (165, 21), (166, 22)], '#4e77ca')
    for x, y, d in kreis_px(66, 80, 4):                    # Tintenfleck
        if d < 2 + 1.5 * vn(x, y, 3, 3, 133):
            b.set(x, y, '#2b457e' if d > 1.2 else '#14285a')
    # Emblem: Winkelmesser-Kreis in blauem Kugelschreiber — kräftiger Ring, Gradstriche, Zirkeleinstich mit Achsen
    TINTE = F('#2b457e', '#4e77ca', '#89abdc')
    ringband(b, 96, 50, 28.5, 26.4, lambda x, y, w, t: b.t(x, y, TINTE, 0.5 - (0.5 if hsh(x, y, 134) > 0.85 else 0) + (0.5 if hsh(x, y, 135) > 0.9 else 0), 0))
    for k in range(24):
        w, lang = k * math.pi / 12, (6 if k % 6 == 0 else 4 if k % 2 == 0 else 2)
        for r10 in range(0, lang * 10, 5):
            r = 25.6 - r10 / 10
            b.t(96 + math.cos(w) * r, 50 + math.sin(w) * r, TINTE, 0.5, 0)
    for i in range(-3, 4):
        b.t(96 + i, 47, TINTE, 0.5, 0); b.t(96, 47 + i * 0.99, TINTE, 0.5, 0)
    b.set(96, 47, '#3a2412')

    e = Rand('#282834')
    for v in range(TH):
        for u in range(0, 20):                             # Linoleumplatten
            fu = u % 10 == 0 or v % 20 == 0
            e.t(u, v, LINO, 0.3 if fu else 0.58 + (0.14 if ((u // 10) + (v // 20)) % 2 else 0) + (vn(u, v, 6, 6, 136, 30, TH) - 0.5) * 0.12, 0)
        e.t(20, v, BUCHE, 0.0, 0)                          # Tischkante
        e.t(21, v, BUCHE, 1.0, 0)
    # Stuhl: Lehne, Sitz, Metallbeine
    for (u, v) in ((4, 6), (16, 6), (4, 22), (16, 22)):
        rund(e, u, v, 1.4, STAHL, hoch=1, v=0.4)
    kiste(e, 4, 8, 13, 13, BUCHE, hoch=3, v=0.4)
    kiste(e, 3, 4, 15, 3, BUCHE, hoch=4, v=0.25)
    for y in (11, 14, 17):
        e.rt(6, y, 15, y + 1, BUCHE, 0.25, 0)
    # Schulranzen
    rund(e, 10, 40, 6.5, ROT, hoch=3, v=0.6, ry=8.5)
    kiste(e, 6, 41, 9, 6, ROT, hoch=0, v=0.42)
    e.rt(9, 43, 12, 45, MESSING, 0.7, 0)
    stab(e, 7, 32, 7, 36, STAHL, dick=1, hoch=0, v=0.3)
    stab(e, 13, 32, 13, 36, STAHL, dick=1, hoch=0, v=0.3)
    # Papierflieger und Papierkugel
    e.ab(8, 59, 0.3); e.ab(10, 60, 0.3); e.ab(12, 61, 0.3); e.ab(13, 62, 0.3)
    e.sprite(5, 53, ['w........', 'wwww.....', 'gwwwwww..', '.gwwwwwww', '.gwwwww..', '..gwww...', '..gww....', '...g.....'], {'w': '#ffffff', 'g': '#d2d2db'})
    rund(e, 16, 66, 2.2, WEISS, hoch=1, v=0.7)
    # Bücher und Apfel
    kiste(e, 3, 70, 12, 9, BLAU, hoch=2, v=0.6)
    kiste(e, 5, 72, 12, 9, APFELGRUEN, hoch=2, v=0.45)
    e.rt(7, 75, 15, 76, CREME, 0.9, 0)
    rund(e, 10, 76, 2.8, ROT, hoch=1, v=0.7, glanz='#fe7476')
    e.set(10, 74, '#3a5a25'); e.set(11, 73, '#5b9438')
    # Globus
    schatten_ell(e, 12, 93, 6, 5)
    for x, y, d in kreis_px(10, 90, 6):
        if d <= 6:
            n = -((x + 0.5 - 10) + (y + 0.5 - 90)) / 8.5
            land = vn(x * 1.3, y * 1.3, 5, 4, 137, 60, 130) > 0.52
            e.t(x, y, APFELGRUEN if land else WASSER[2:], (0.5 if land else 0.45) + n * 0.35, 0.2)
    wulst(e, 10, 90, 7.4, 6.2, MESSING, hoch=0, v=0.55)
    m = meta(0.08, [staub(10, ['#ffffff', '#e2d8cb'], 0.3, 1), funkeln([(96, 22), (68, 50), (124, 50), (96, 78)], ['#ffffff', '#b4cff8'])])
    return b, e, m, {}


EISEN = F('#141414', '#222222', '#323232', '#535353', '#686868', '#7f7f7f')


def zahnrad(e, cx, cy, r, zaehne, reihe, hoch=2, v=0.5):
    def drin(x, y):
        dx, dy = x + 0.5 - cx, y + 0.5 - cy
        d, w = math.hypot(dx, dy), math.atan2(dy, dx)
        return (d <= r - 1.6 or (d <= r and math.cos(w * zaehne) > 0.1)) and d > r * 0.28
    pts = [(x, y) for y in range(int(cy - r - 1), int(cy + r + 2)) for x in range(int(cx - r - 1), int(cx + r + 2)) if drin(x, y)]
    for x, y in pts:
        e.ab(x + hoch * LX, y + hoch, 0.3)
    for x, y in pts:
        n = -((x + 0.5 - cx) * LX + (y + 0.5 - cy)) / r / 1.414
        d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
        e.t(x, y, reihe, v + n * 0.25 + (0.15 if not drin(x - LX, y - 1) else 0) - (0.2 if not drin(x + LX, y + 1) else 0) - (0.12 if d < r * 0.55 else 0), 0)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 14) WERKSTATT — verschraubte Riffelblech-Platten, Ölflecken, Schleifspuren, aufgemalter Warnring mit Zahnrad; Rand: Warnstreifen,
#     Werkzeugkiste, Zahnräder, Schraubenschlüssel, Ölkanne mit Lache, Fass
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def werkstatt():
    b = Bild(TW, TH, weich=0)
    for y in range(TH):
        for x in range(TW):
            lx, ly = (x + 24) % 48, y % 50                 # Plattenstöße bei x = 24 + 48k (Gassen) und im Mittelband
            p = ((x + 24) // 48, y // 50)
            v = 0.47 + (hsh(p[0], p[1], 141) - 0.5) * 0.08 + (vn(x, y, 30, 40, 142) - 0.5) * 0.1
            if lx == 0 or ly == 49:
                b.t(x, y, STAHL, 0.02, 0)
                continue
            if lx == 1 or ly == 0:
                v += 0.2
            if lx == 47 or ly == 48:
                v -= 0.16
            gx, gy = lx // 6, ly // 6                      # Riffelung: Tränen im Versatz, abwechselnd / und \ (Lichtpixel + Schattenpixel)
            ix, iy = lx % 6, ly % 6
            if 3 < lx < 45 and 3 < ly < 46 and (gx + gy) % 2 == 0:
                if (gx % 2 == 0 and (ix, iy) in ((1, 3), (2, 2), (3, 1))) or (gx % 2 == 1 and (ix, iy) in ((1, 1), (2, 2), (3, 3))):
                    v += 0.16
                elif (gx % 2 == 0 and (ix, iy) in ((2, 4), (3, 3), (4, 2))) or (gx % 2 == 1 and (ix, iy) in ((2, 1), (3, 2), (4, 3))):
                    v -= 0.16
            b.t(x, y, STAHL, v)
    for py in (0, 50):                                     # Schrauben in den Plattenecken
        for px in range(-24, TW, 48):
            for (dx, dy) in ((4, 3), (43, 3), (4, 45), (43, 45)):
                rund(b, px + dx + 0.5, py + dy + 0.5, 1.5, STAHL, hoch=1, v=0.7, k=0.3)
    fleck(b, 141, 30, 10, 6, 0.3, 143)                     # Ölflecken
    fleck(b, 52, 72, 12, 7, 0.3, 144)
    fleck(b, 120, 84, 6, 4, 0.36, 145)
    for i in range(22):                                    # Schleifspur
        b.ab(60 + i, 20 + i * 0.3, -0.25, 0)
        b.ab(64 + i, 24 + i * 0.3, -0.25, 0)
    # Emblem: Warnring (gelb/schwarz, abgeblättert) und schabloniertes Zahnrad
    def warn(x, y, w, t):
        if vn(x, y, 5, 5, 146) < 0.24 or b.get(x, y) == STAHL[0]:
            return
        gelb = ((x + y) // 4) % 2 == 0
        b.set(x, y, ('#f8ca21' if hsh(x, y, 147) > 0.25 else '#c79e05') if gelb else '#1a1a2e')
    ringband(b, 96, 50, 29.5, 25, warn)
    for x, y, d in kreis_px(96, 50, 11):
        w = math.atan2(y + 0.5 - 50, x + 0.5 - 96)
        if (4 <= d < 8 or (8 <= d < 10.5 and math.cos(w * 8) > 0.25)) and vn(x, y, 4, 4, 148) > 0.2 and b.get(x, y) != STAHL[0]:
            b.set(x, y, '#f8ca21' if hsh(x, y, 149) > 0.2 else '#c79e05')

    e = Rand('#1a1a2e')
    for v in range(TH):
        for u in range(0, 5):                              # Warnstreifen an der Kante
            e.set(u, v, ('#c79e05' if u < 4 else '#f8ca21') if ((u + v) // 4) % 2 == 0 else '#1a1a2e')
        e.t(5, v, STAHL, 0.8, 0)
        e.t(6, v, STAHL, 0.2, 0)
        e.ab(7, v, 0.3)
    # Werkzeugkiste
    kiste(e, 9, 5, 16, 11, ROT, hoch=3, v=0.6)
    e.rt(10, 10, 24, 11, ROT, 0.25, 0)
    stab(e, 13, 8, 20, 8, STAHL, dick=2, hoch=0, v=0.6)
    e.rt(16, 13, 18, 15, STAHL, 0.8, 0)
    # Zahnräder
    zahnrad(e, 16, 32, 7.5, 9, STAHL, hoch=2, v=0.55)
    zahnrad(e, 23, 42, 4.5, 6, MESSING, hoch=1, v=0.55)
    # Schraubenschlüssel
    stab(e, 10, 52, 22, 61, STAHL, dick=2, hoch=1, v=0.65)
    wulst(e, 9.5, 51.5, 3.2, 1.3, STAHL, hoch=1, v=0.65)
    e.set(7, 49, None); e.set(8, 49, None); e.set(7, 50, None)
    wulst(e, 23, 62, 2.6, 1.0, STAHL, hoch=1, v=0.65)
    # Ölkanne mit Lache
    for x, y, d in kreis_px(19, 76, 6):
        if in_ell(x, y, 19, 76, 6.5, 4.2) < 1 + (vn(x, y, 3, 3, 150, 30) - 0.5) * 0.6:
            e.set(x, y, '#12101f')
    e.set(17, 75, '#7e7d9b'); e.set(18, 75, '#3e3e51'); e.set(21, 77, '#401a66')
    rund(e, 13, 72, 3.4, MESSING, hoch=2, v=0.55)
    stab(e, 15, 70, 20, 67, MESSING, dick=1, hoch=1, v=0.7)
    # Fass
    rund(e, 17, 90, 7.2, F('#14285a', '#2b457e', '#405f8c', '#4e77ca', '#89abdc'), hoch=3, v=0.45)
    wulst(e, 17, 90, 7.2, 6.0, STAHL, hoch=0, v=0.6)
    wulst(e, 17, 90, 4.2, 3.4, STAHL, hoch=0, v=0.3, k=0.2)
    rund(e, 19.5, 87.5, 1.3, EISEN, hoch=0, v=0.3)
    aussen(e, '#1a1a2e')
    m = meta(0.18, [{'t': 'sparksE', 'n': 4, 'x': 23, 'y': 44, 'rise': 14}, staub(10, ['#a5b0c0', '#d2d2db'], 0.5, -1),
                    funkeln([(96, 23), (69, 50), (123, 50), (96, 77), (28, 3), (67, 3), (124, 48), (76, 53)], ['#ffffff', '#f8ca21'])])
    return b, e, m, {}


PFL = F('#535353', '#686868', '#7f7f7f', '#929292', '#a8a8a8', '#b9b9b9')
PFL_WARM = F('#6b4a2a', '#886c44', '#a89370', '#b29466', '#ccb799')
PFL_KALT = F('#3e3e51', '#59606e', '#808898', '#9aa3b6', '#a5b0c0')


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 15) PFLASTER — Reihenpflaster aus Granit (einzelne warme und blaugraue Steine), Kanaldeckel aus Gusseisen im Steinkranz, Pfütze, Laub;
#     Rand: Hauswand, Bordsteinplatten, Rinnstein, Laterne, Apfelkiste, Fass, Blumenkübel, Mehlsack
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def pflaster():
    b = Bild(TW, TH, weich=0)
    FUGE = '#535353'
    for y in range(TH):
        for x in range(TW):
            reihe_i, ly = y // 5, y % 5
            xo = x + (4 if reihe_i % 2 else 0)
            st, lx = xo // 8, xo % 8
            if ly == 4 or lx == 7:
                b.set(x, y, FUGE if vn(x, y, 16, 12, 151) < 0.7 else '#2f4e1d')      # Fuge, stellenweise bemoost
                continue
            h = hsh(st % 24, reihe_i, 152)
            reihe = PFL_WARM if h < 0.14 else PFL_KALT if h > 0.88 else PFL
            v = (0.62 if reihe is PFL else 0.55) + (hsh(st % 24, reihe_i, 153) - 0.5) * 0.3 + (vn(x, y, 40, 30, 154) - 0.5) * 0.14
            if ly == 0 or lx == 0:
                v += 0.14
            if ly == 3 or lx == 6:
                v -= 0.14
            b.t(x, y, reihe, v)
    # Emblem: Steinkranz und Kanaldeckel
    for x, y, d in kreis_px(96, 50, 23):
        dx, dy = x + 0.5 - 96, y + 0.5 - 50
        w = math.atan2(dy, dx)
        if d < 14.5:
            n = -(dx + dy) / 20
            ring, sektor = int(d / 2.6), int((w + math.pi) * 12 / (2 * math.pi) + (0.5 if int(d / 2.6) % 2 else 0))
            v = 0.5 + n * 0.3 + (0.22 if (ring + sektor) % 2 == 0 else -0.14)
            if d > 12.6:
                v = 0.62 + n * 0.5                         # Rand des Deckels
            if d < 2.6:
                v = 0.75
            b.t(x, y, EISEN, v, 0)
        elif d < 15.8:
            b.t(x, y, EISEN, 0.05 if dx + dy < 0 else 0.3, 0)                    # Spalt um den Deckel
        elif d < 22:
            f = (w + math.pi) * 20 / (2 * math.pi)
            if abs(f % 1 - 0.5) > 0.44 or d > 21.2 or d < 16.4:
                b.set(x, y, FUGE)
            else:
                k = int(f)
                b.t(x, y, PFL, 0.55 + (hsh(k, 7, 155) - 0.5) * 0.3 + (0.14 if d < 17.4 or f % 1 < 0.2 else -0.14 if d > 20.2 or f % 1 > 0.8 else 0) * (1 if dx + dy < 0 else -1), 0)
    b.rect(91, 49, 93, 51, '#141414'); b.rect(99, 49, 101, 51, '#141414')         # Aushebelöcher
    # Pfütze (spiegelt den Himmel), Laub
    for y in range(68, 84):
        for x in range(108, 136):
            d = math.sqrt(in_ell(x, y, 121, 76, 12, 6)) + (vn(x, y, 6, 5, 156) - 0.5) * 0.5
            if d < 1:
                b.set(x, y, '#59606e' if d > 0.8 else '#808898' if (x - y * 2) % 14 > 3 else '#a5b0c0')
    for k in range(14):
        x, y = int(hsh(k, 1, 157) * TW), int(hsh(k, 2, 157) * TH)
        if math.hypot(x - 96, y - 50) > 24:
            c1, c2 = (('#e37435', '#bd440f'), ('#c79e05', '#8b5b04'), ('#9d342f', '#68332a'))[k % 3]
            b.set(x, y, c1); b.set(x + 1, y, c1); b.set(x + 1, y + 1, c2); b.set(x + 2, y + 1, c2)

    e = Rand('#282834')
    WAND = F('#12101f', '#1a1a2e', '#282834', '#3e3e51')
    PLATTE = F('#59606e', '#808898', '#9aa3b6', '#a5b0c0', '#d2d2db')
    for v in range(TH):
        for u in range(0, 5):                              # Hauswand (Sockel), Türschwelle
            e.t(u, v, WAND, 0.5 + (0.3 if u == 4 else 0) + (hsh(u, v // 7, 158) - 0.5) * 0.3, 0)
        for u in range(5, 13):                             # Bordsteinplatten
            s = (v + 5) % 16
            e.t(u, v, PLATTE, 0.15 if s == 0 else 0.6 + (hsh(1, (v + 5) // 16, 159) - 0.5) * 0.25 + (0.15 if s == 1 or u == 5 else 0), 0)
        e.t(13, v, PLATTE, 0.95, 0)                        # Bordsteinkante
        e.t(14, v, PLATTE, 0.3, 0)
        e.set(15, v, '#282834')                            # Rinnstein
        e.ab(16, v, 0.3)
    e.rt(0, 40, 5, 60, F('#3a2412', '#5a341a', '#6e4421'), lambda x, y: 0.6 if x < 4 else 0.2, 0)        # Haustür
    e.rt(5, 42, 8, 58, PLATTE, 0.9, 0)
    for v in range(61, 67):                                # Gully
        e.rect(13, v, 17, v + 1, '#141414' if v % 2 else '#535353')
    # Straßenlaterne (Flamme: flameE)
    rund(e, 9, 10, 3.6, EISEN, hoch=3, v=0.5)
    kiste(e, 7, 8, 5, 5, EISEN, hoch=0, v=0.6)
    e.rect(8, 9, 11, 12, '#ffe469')
    # Apfelkiste
    kiste(e, 16, 22, 12, 12, KORB, hoch=3, v=0.5)
    e.rt(17, 23, 27, 33, KORB, 0.1, 0)
    for j in range(3):
        for i in range(3):
            rund(e, 19 + i * 3.2, 25 + j * 3.2, 1.7, ROT if (i + j) % 3 else APFELGRUEN, hoch=0, v=0.7)
    # Fass
    rund(e, 21, 48, 6.4, EICHE, hoch=3, v=0.5)
    wulst(e, 21, 48, 6.4, 5.4, EISEN, hoch=0, v=0.6)
    for u in (18, 21, 24):
        e.rt(u, 44, u + 1, 53, EICHE, 0.2, 0)
    # Blumenkübel
    kiste(e, 18, 70, 9, 14, ZIEGEL, hoch=3, v=0.6)
    e.rt(19, 71, 26, 83, ERDE, 0.6, 0)
    for i, (u, v, c) in enumerate(((20, 73, '#e73b41'), (24, 75, '#ffd61a'), (21, 78, '#f174ab'), (24, 81, '#e73b41'), (20, 82, '#ffffff'))):
        e.set(u + 1, v + 1, '#2f4e1d'); e.set(u - 1, v + 1, '#5b9438'); e.set(u, v + 1, '#3a5a25')
        e.set(u, v, c); e.set(u + 1, v, c)
    # Mehlsack
    rund(e, 22, 93, 5, CREME, hoch=2, v=0.7, ry=4.2)
    e.rt(21, 88, 24, 90, CREME, 0.35, 0)
    aussen(e, '#282834')
    m = meta(0.16, [{'t': 'flameE', 'x': 9, 'y': 10, 'small': True}, staub(10, ['#e37435', '#c79e05', '#e2d8cb'], 0.6, -1),
                    funkeln([(96, 50), (114, 74), (125, 77), (90, 43)], ['#ffffff', '#d2d2db'])])
    return b, e, m, {}


BRETT = F('#1f0f04', '#27180c', '#3a2412', '#5a341a', '#6e4421', '#9d612f', '#ca874e')


def heller_maske(b, m, x, y, dv):
    """Puls-Maske: derselbe Pixel, in seiner Farbreihe um dv heller — nur eintragen, wenn sich die Farbe ändert."""
    p = b._xy(x, y)
    l = b.lv[p[1]][p[0]]
    if l:
        c = ton(l[0], l[1] + dv * 4.0 / max(4, len(l[0])), p[0], p[1], b.weich)
        if c != b.px[p[1]][p[0]]:
            m.set(x, y, c)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 16) BÜHNE — dunkle Bühnenbretter zum Saal hin, Lichtkegel des Verfolgers (atmet), aufgemalter Standkreis, Klebeband-Marken, Versenkung;
#     Rand: Samtvorhang mit Goldborte, Rampenlichter mit Lichtfächern, Sandsack, Seil, Requisitenkiste
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def buehne():
    b = Bild(TW, TH, weich=0.3)
    lit, half = Maske(), Maske()
    dielen(b, 8, BRETT, 161, '#08060c', v0=0.4, streu=0.05, maser=0.14, stoss=90, astl=0.12)
    # Versenkung: Klappe mit Fuge, Scharnieren und Zugring
    for y in range(60, 89):
        for x in range(133, 158):
            if x in (133, 157) or y in (60, 88):
                b.set(x, y, '#08060c')
            elif x == 134 or y == 61:
                b.ab(x, y, -0.2, 0)
    for y in (66, 80):
        b.rect(132, y, 135, y + 3, '#535353'); b.set(132, y, '#7f7f7f')
    wulst(b, 152, 74, 2.6, 1.2, MESSING, hoch=1, v=0.6)
    # Lichtkegel: Bretter im Licht (weicher Rand)
    for y in range(TH):
        for x in range(TW):
            d = math.sqrt(in_ell(x, y, 96, 50, 50, 33))
            if d < 1:
                b.ab(x, y, -0.34 * klemme((1 - d) * 2.2))
    # Emblem: aufgemalter Standkreis (abgetreten) mit Achsmarken
    def farbe(x, y, seed=162):
        if b.get(x, y) != '#08060c' and vn(x, y, 6, 8, seed) > 0.3:
            farbe_auf(b, x, y, '#e2d8cb', '#c5b7a0', 0.55)
    ringband(b, 96, 50, 28.5, 26, lambda x, y, w, t: farbe(x, y))
    for i in range(-5, 6):
        for j in (0, 1):
            farbe(96 + i, 49 + j, 163); farbe(95 + j, 50 + i, 163)
    for (cx, cy) in ((96, 20), (96, 80), (66, 50), (126, 50)):
        for i in range(-2, 3):
            farbe(cx + (i if cy != 50 else 0), cy + (i if cy == 50 else 0), 164); farbe(cx + (i if cy != 50 else 1), cy + (i if cy == 50 else 1), 164)
    # Klebeband-Marken (Leuchtband) in den Gassen: Winkel für Möbel, T-Marken
    def band(pts, c1, c2):
        for (x, y) in pts:
            b.ab(x + 1, y + 1, 0.3, 0)
        for (x, y) in pts:
            b.set(x, y, c1 if (x + y) % 5 else c2)
    L = lambda x, y, sx, sy: [(x + i * sx, y) for i in range(6)] + [(x + i * sx, y + sy) for i in range(6)] + [(x, y + i * sy) for i in range(2, 6)] + [(x + sx, y + i * sy) for i in range(2, 6)]
    band(L(66, 22, 1, 1), '#f7f7ad', '#fffbd2')
    band(L(126, 22, -1, 1), '#f7f7ad', '#fffbd2')
    band(L(66, 78, 1, -1), '#6be9fa', '#b6eff7')
    band(L(126, 78, -1, -1), '#f174ab', '#f8b4c8')
    band([(40 + i, 49 + j) for i in range(8) for j in (0, 1)] + [(43 + j, 51 + i) for i in range(5) for j in (0, 1)], '#f7f7ad', '#fffbd2')
    band([(144 + i, 49 + j) for i in range(8) for j in (0, 1)] + [(147 + j, 44 + i) for i in range(5) for j in (0, 1)], '#f7f7ad', '#fffbd2')
    for y in range(22, 79):                                # Puls: der Kern des Lichtkegels wird heller
        for x in range(56, 137):
            d = math.sqrt(in_ell(x, y, 96, 50, 36, 23))
            if d < 1:
                heller_maske(b, lit, x, y, 0.2 * klemme((1 - d) * 3))
                heller_maske(b, half, x, y, 0.1 * klemme((1 - d) * 3))

    e = Rand('#08060c')
    for v in range(TH):
        for u in range(0, 9):                              # Samtvorhang: Faltenwurf
            f = math.sin((v + 2.5 * math.sin(u * 0.8)) * 2 * math.pi / 12.5)
            e.t(u, v, ROT, 0.42 + f * 0.26 - (0.12 if u < 2 else 0), 0.3)
        e.t(9, v, GOLD, 0.6 if v % 3 else 0.25, 0)         # Goldborte mit Fransen
        e.t(10, v, GOLD, 0.35 if v % 2 else 0.1, 0)
        e.ab(11, v, 0.5)
        e.ab(12, v, 0.3)
    for cy in (12, 37, 62, 87):                            # Rampenlichter: Gehäuse, Birne, Lichtfächer auf den Brettern
        for y in range(cy - 7, cy + 8):
            for u in range(19, 30):
                if abs(y - cy) <= (u - 18) * 0.62 and (u + y) % 2 == 0:
                    e.set(u, y, '#9d612f' if u < 24 and abs(y - cy) < 3 else '#6e4421')
        kiste(e, 13, cy - 3, 6, 7, EISEN, hoch=2, v=0.5)
        e.rect(18, cy - 2, 20, cy + 3, '#fff196')
        e.set(18, cy, '#fffbd2'); e.set(19, cy - 2, '#ffe469'); e.set(19, cy + 2, '#ffe469')
    # Sandsack, Seilschnecke, Requisitenkiste
    rund(e, 21, 24, 4.2, CREME, hoch=2, v=0.45, ry=5)
    e.rt(20, 18, 23, 20, CREME, 0.25, 0)
    for r_a in (5.5, 3.3):
        wulst(e, 22, 49.5, r_a, r_a - 2.0, TAU, hoch=1 if r_a > 5 else 0, v=0.5, k=0.5)
    kiste(e, 14, 69, 13, 12, EICHE, hoch=3, v=0.42)
    for u in (18, 22):
        e.rt(u, 70, u + 1, 80, EICHE, 0.15, 0)
    e.rt(14, 74, 27, 76, EISEN, 0.5, 0)
    aussen(e, ROT[1])
    m = meta(0.22, [{'t': 'pulse', 'src': 'spot', 'period': 4200}, staub(18, ['#fff196', '#e0c085', '#ffffff'], 0.3, 1, 14, 86),
                    funkeln([(96, 50), (66, 22), (126, 22), (66, 78), (126, 78), (152, 74)], ['#fffbd2', '#ffffff'])])
    return b, e, m, {'spot-lit': lit, 'spot-half': half}


FLOR = F('#2a0404', '#3a0000', '#520a0c', '#6a1c14', '#8b0d0d', '#9d342f')
NACHT = F('#12101f', '#00213f', '#14285a', '#223962', '#2b457e')
GARN = F('#886c44', '#b29466', '#ccb799', '#e0c085', '#ebdcc1')
KATZE = F('#7d3911', '#bd440f', '#e37435', '#f4ae64', '#fbc86a')


def borte(b, x, y, quer, pos, lauf):
    """Teppichborte, 9 Fäden breit: Nachtblau – Garnband mit S-Ranke – Nachtblau. pos = 0…8 quer zur Borte, lauf = Position längs."""
    if pos in (0, 8):
        b.t(x, y, NACHT, 0.55, 0)
    elif pos in (1, 7):
        b.t(x, y, GOLD, 0.35, 0)
    else:
        m = ['.#...#..', '##...##.', '.#####..', '...#....', '...#####'][pos - 2][lauf % 8] == '#'
        b.t(x, y, FLOR if m else GARN, 0.75 if m else 0.5 + (hsh(x, y, 171) - 0.5) * 0.2, 0)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 17) TEPPICH — geknüpfter Teppich: roter Flor mit Strichlagen, Streumuster, Medaillon in Nachtblau und Gold, Borten fern und nah;
#     Rand: Seitenborte, Eichendielen, Sitzkissen, Teetasse, Buch, schlafende Katze, Hausschuhe
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def teppich():
    b = Bild(TW, TH, weich=0.25)
    for y in range(TH):
        for x in range(TW):
            if y < 9 or y >= 91:                           # Borten (fern/nah)
                borte(b, x, y, True, y if y < 9 else 99 - y, x)
                continue
            v = 0.66 + (vn(x, y, 34, 22, 172) - 0.5) * 0.3 + (0.05 if y % 2 else 0)     # Flor: Strichlagen
            qx, qy = (x // 2) * 2 + 1, (y // 2) * 2 + 1     # Knoten: Muster im 2-px-Raster
            dx, dy = abs(qx - 96), abs(qy - 50)
            d = dx / 33.0 + dy / 24.0
            zack = 0.06 * (1 if (dx // 4) % 2 == 0 else -1)                               # gezackte Kontur
            if d < 1.0 + zack:
                if d > 0.86 + zack:
                    b.t(x, y, GARN, 0.6, 0)
                elif d > 0.78 + zack:
                    b.t(x, y, GOLD, 0.35, 0)
                elif d > 0.5:
                    b.t(x, y, NACHT, v - 0.1)
                    if (qx // 2 + qy // 2) % 6 == 0 and 0.56 < d < 0.74:
                        b.t(x, y, GARN, 0.35, 0)
                elif d > 0.43:
                    b.t(x, y, GOLD, 0.35, 0)
                else:
                    r = math.hypot(qx - 96, (qy - 50) * 1.25)
                    w = math.atan2(qy - 50, qx - 96)
                    if r < 3:
                        b.t(x, y, GOLD, 0.6, 0)
                    elif r < 4.5 + 4.5 * abs(math.cos(w * 4)):
                        b.t(x, y, GARN, 0.62 if r < 6 else 0.4, 0)
                    else:
                        b.t(x, y, FLOR, v + 0.2)
                continue
            if dx / 6.0 + abs(dy) / 5.0 < 1 and 36 < dx < 44:                              # Anhänger an den Medaillonspitzen
                b.t(x, y, GOLD if dx / 6.0 + dy / 5.0 > 0.55 else NACHT, 0.35 if dx / 6.0 + dy / 5.0 > 0.55 else 0.6, 0)
                continue
            mx, my = (qx + 12) % 24 - 12, (qy - 12) % 25 - 12                              # Streumuster: Rauten mit Garnpunkt, versetzt
            if ((qx + 12) // 24) % 2:
                my = (qy - 24) % 25 - 12
            if abs(mx) + abs(my) <= 4:
                b.t(x, y, GARN if abs(mx) + abs(my) <= 1 else NACHT, 0.4 if abs(mx) + abs(my) <= 1 else 0.6, 0)
                continue
            b.t(x, y, FLOR, v)

    e = Rand('#1f0f04')
    dielen(e, 7, EICHE, 173, '#27180c', x0=0, x1=21, v0=0.45, streu=0.07, maser=0.14, stoss=60, astl=0.0)
    for v in range(TH):
        e.t(20, v, FLOR, 0.15 if v % 2 else 0.5, 0)        # umstochene Kante
        for u in range(21, 30):
            borte(e, u, v, False, u - 21, v)
    # Sitzkissen (Pouf) mit Knopf und Nähten
    rund(e, 10, 14, 7.2, TUERKIS, hoch=3, v=0.5)
    for k in range(8):
        w = k * math.pi / 4
        for r in (2.5, 3.8, 5.1, 6.3):
            e.ab(10 + math.cos(w) * r, 14 + math.sin(w) * r, 0.2, 0)
    rund(e, 10, 14, 1.4, GOLD, hoch=0, v=0.6)
    # Teetasse auf Untertasse
    rund(e, 11, 34, 5.2, KERAMIK, hoch=1, v=0.6, k=0.25)
    becher(e, 11, 34, 3.4, F('#7d3911', '#bd440f', '#e37435'))
    # Buch mit Lesezeichen
    kiste(e, 4, 44, 10, 13, FILZ, hoch=2, v=0.55)
    e.rt(12, 45, 13, 56, CREME, 0.85, 0)
    e.rt(6, 47, 11, 48, GOLD, 0.5, 0)
    e.rt(8, 55, 9, 59, ROT, 0.7, 0)
    # schlafende Katze, eingerollt: Rumpf, Kopf mit Ohren auf den Pfoten, Schwanz um den Körper
    schatten_ell(e, 12.5, 73, 7.5, 6)
    rund(e, 11, 71, 7, KATZE, hoch=0, v=0.6, ry=5.6)
    for i in range(-5, 6):                                 # Tigerung quer über den Rücken
        for j, off in enumerate((-3, 0, 3, 6)):
            if abs(i) < 5 - abs(off) * 0.5:
                e.ab(11 + off + (1 if abs(i) > 2 else 0), 70 + i * 0.9, 0.3, 0)
    stab(e, 5, 76, 16, 77, KATZE, dick=2, hoch=0, v=0.5)     # Schwanz
    e.t(4, 75, KATZE, 0.2, 0); e.t(4, 74, KATZE, 0.2, 0)
    rund(e, 7, 73, 3.1, KATZE, hoch=0, v=0.75)             # Kopf
    e.t(4, 70, KATZE, 0.9, 0); e.t(5, 70, KATZE, 0.4, 0); e.t(8, 69, KATZE, 0.9, 0); e.t(9, 70, KATZE, 0.4, 0); e.t(4, 71, KATZE, 0.6, 0); e.t(9, 71, KATZE, 0.5, 0)
    e.set(5, 73, '#27180c'); e.set(6, 73, '#27180c'); e.set(8, 74, '#27180c'); e.set(9, 74, '#27180c'); e.set(7, 75, '#f8b4c8')
    # Hausschuhe
    for (x0, y0) in ((5, 86), (11, 87)):
        schatten_rect(e, x0 + 1, y0 + 2, x0 + 6, y0 + 11, 0.3)
        rund(e, x0 + 2.5, y0 + 4.5, 2.6, NACHT[1:], hoch=0, v=0.7, ry=4.6)
        rund(e, x0 + 2.5, y0 + 6.5, 1.5, NACHT, hoch=0, v=0.1, k=-0.1, ry=2.2)
    m = meta(0.18, [staub(12, ['#e0c085', '#ebdcc1'], 0.3, 1), funkeln([(96, 50), (63, 50), (129, 50), (96, 26), (96, 74), (56, 50), (136, 50)], ['#fff196', '#f8ca21'])])
    return b, e, m, {}


TATAMI = F('#886c44', '#a89370', '#b29466', '#ccb799', '#e0c085', '#ebdcc1')
TUSCHE = F('#12101f', '#1a1a2e', '#223962', '#2b457e')


def andon(e, x0, y0):
    """Papierlaterne von oben: dunkler Holzrahmen, Papier, Licht (Flamme: flameE)."""
    kiste(e, x0, y0, 8, 8, NUSS, hoch=2, v=0.4)
    e.rt(x0 + 1, y0 + 1, x0 + 7, y0 + 7, CREME, 0.9, 0)
    e.rt(x0 + 2, y0 + 2, x0 + 6, y0 + 6, GOLD, 0.85, 0)


# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
# 18) DOJO — Übungshalle (Tutorial, Turnhalle): Tatami-Matten mit Stoffkanten, mit dem Pinsel gezogener Ensō-Kreis, zwei Startlinien;
#     Rand: polierte Dielen, Waffenständer, Papierlaternen, Taiko-Trommel, Sitzkissen, Sandalen
# ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
def dojo():
    b = Bild(TW, TH, weich=0.2)
    for y in range(TH):
        for x in range(TW):
            r_i, ly = y // 25, y % 25
            xo = x + (24 if r_i % 2 else 0) + 24           # Mattenstöße versetzt; in den ungeraden Reihen bei x = 72/120 (Gassen)
            m_i, lx = xo // 48, xo % 48
            if ly in (0, 24):                              # Stoffkante (Heri) an den Längsseiten: nachtblau mit Goldpunkt
                b.t(x, y, TUSCHE, 0.45 if ly == 0 else 0.2, 0)
                if x % 6 == 2 and ly == 0:
                    b.set(x, y, '#c79e05')
                continue
            if lx == 0:
                b.t(x, y, TATAMI, 0.0, 0)
                continue
            v = 0.6 + (hsh(m_i % 4, r_i, 181) - 0.5) * 0.14      # jede Matte ein wenig anders ausgeblichen
            v += (vn(x, y, 2, 22, 182) - 0.5) * 0.13          # Binsen: feine Läufe in y (zum Fluchtpunkt)
            if lx == 1 or ly == 1:
                v += 0.12
            if lx == 47 or ly == 23:
                v -= 0.12
            b.t(x, y, TATAMI, v)
    fleck(b, 96, 50, 60, 36, -0.1, 183)                    # ausgetretene Mitte
    # Emblem: Ensō — ein Pinselzug, satt angesetzt, dünn und trocken auslaufend
    for x, y, d in kreis_px(96, 50, 32):
        w = (math.atan2(y + 0.5 - 50, x + 0.5 - 96) - 2.3) % (2 * math.pi)       # Ansatz unten links, Zug im Uhrzeigersinn
        lauf = w / (2 * math.pi)
        if lauf > 0.93:
            continue                                       # offene Stelle
        dicke = 4.6 - 3.3 * lauf ** 0.8 + 0.7 * math.sin(lauf * 19)
        mitte = 26.5 + 0.9 * math.sin(lauf * 7)
        ab = abs(d - mitte)
        if ab < dicke / 2:
            trocken = lauf > 0.55 and vn(w * 40, d * 3, 9, 1.5, 184, 400, 100) < (lauf - 0.5) * 1.5
            if not trocken:
                b.t(x, y, TUSCHE, 0.3 if ab < dicke / 2 - 1 else 0.62, 0)
    for (px, py) in ((75, 77), (72, 74), (78, 80), (70, 79)):       # Tuschespritzer am Ansatz
        b.t(px, py, TUSCHE, 0.4, 0)
    for x0 in (85, 105):                                   # Startlinien im Mittelband (weißes Band)
        for y in range(46, 53):
            b.ab(x0 + 2, y + 1, 0.25, 0)
            b.set(x0, y, '#ffffff'); b.set(x0 + 1, y, '#e2d8cb')

    e = Rand('#27180c')
    dielen(e, 7, EICHE, 185, '#3a2412', x0=0, x1=21, v0=0.62, streu=0.05, maser=0.12, stoss=66, astl=0.0)
    for v in range(TH):
        e.t(0, v, NUSS, 0.3, 0)                            # Wandleiste
        e.t(1, v, NUSS, 0.6, 0)
        e.ab(2, v, 0.3)
        e.t(21, v, NUSS, 0.75, 0)                          # Mattenrahmen und Stoffkante
        e.t(22, v, NUSS, 0.3, 0)
        e.t(23, v, TUSCHE, 0.6, 0)
        e.t(24, v, TUSCHE, 0.3, 0)
        if v % 6 == 2:
            e.set(23, v, '#c79e05')
    # Waffenständer: zwei Querhölzer, darauf Stäbe und Holzschwert
    for u in (4, 15):
        kiste(e, u, 4, 3, 21, NUSS, hoch=2, v=0.55)
    for i, y in enumerate((7, 11, 15, 20)):
        stab(e, 2, y, 19, y, EICHE if i != 2 else NUSS, dick=2 if i != 3 else 1, hoch=2, v=0.7 if i != 2 else 0.6)
    e.rt(4, 15, 6, 17, MESSING, 0.7, 0)
    andon(e, 6, 31)
    # Taiko: Fell mit Nagelkranz, Schlägel
    rund(e, 11, 53, 8, ZIEGEL, hoch=3, v=0.4)
    rund(e, 11, 53, 6.4, CREME, hoch=0, v=0.8, k=0.2)
    for k in range(14):
        w = k * 2 * math.pi / 14
        e.set(11 + math.cos(w) * 7.2, 53 + math.sin(w) * 7.2, '#1f0f04')
    stab(e, 5, 49, 13, 55, EICHE, dick=1, hoch=1, v=0.8)
    stab(e, 9, 57, 17, 51, EICHE, dick=1, hoch=1, v=0.6)
    # Sitzkissen
    kiste(e, 4, 67, 11, 11, LILA, hoch=2, v=0.6)
    kiste(e, 8, 70, 11, 11, ROT, hoch=2, v=0.6)
    e.t(13, 75, GOLD, 0.6, 0); e.t(14, 75, GOLD, 0.4, 0)
    for (u, v) in ((8, 70), (18, 70), (8, 80), (18, 80)):
        e.t(u, v, GOLD, 0.5, 0)
    andon(e, 6, 85)
    # Sandalen
    for x0 in (16, 20):
        kiste(e, x0, 91, 3, 7, TATAMI, hoch=1, v=0.55)
        e.set(x0 + 1, 93, '#b5171c'); e.set(x0, 94, '#b5171c'); e.set(x0 + 2, 94, '#b5171c')
    m = meta(0.1, [{'t': 'flameE', 'x': 10, 'y': 34, 'small': True}, {'t': 'flameE', 'x': 10, 'y': 88, 'small': True},
                    {'t': 'sparksE', 'n': 2, 'x': 10, 'y': 32, 'rise': 12}, staub(12, ['#fff8e8', '#e2d8cb', '#c5b7a0'], 0.4, 1),
                    funkeln([(85, 47), (105, 47), (96, 23), (69, 50), (123, 50), (38, 25), (150, 75)], ['#ffffff', '#f9ecb3'])], tutorial=True)
    return b, e, m, {}


FELDER = {'schiffsdeck': schiffsdeck, 'dueltisch': dueltisch, 'stranddecke': stranddecke, 'holoarena': holoarena, 'bettdecke': bettdecke, 'rasen': rasen,
          'lagerfeuer': lagerfeuer, 'heissequelle': heissequelle, 'schwimmbad': schwimmbad, 'vulkan': vulkan, 'gewoelbe': gewoelbe, 'schreibtisch': schreibtisch,
          'klassenzimmer': klassenzimmer, 'werkstatt': werkstatt, 'pflaster': pflaster, 'buehne': buehne, 'teppich': teppich, 'dojo': dojo}


def main(argv):
    global LX
    wahl = [a for a in argv if not a.startswith('-')] or list(FELDER)
    aus = os.environ.get('PP_BF_ZIEL') or os.path.join(WURZEL, 'public', 'bf')    # PP_BF_ZIEL: Probebacken in einen anderen Ordner
    for fid in wahl:
        b, e, m, masken = FELDER[fid]()
        LX = -1                                            # rechtes Randstück: gleiche Anordnung (u = 0 außen), Körper fürs Licht von links im Bild schattiert
        try:
            e_r = FELDER[fid]()[1]
        finally:
            LX = 1
        ziel = os.path.join(aus, fid)
        os.makedirs(ziel, exist_ok=True)
        b.speichern(os.path.join(ziel, 'bg.png'))
        e.speichern(os.path.join(ziel, 'edge_l.png'))
        e_r.speichern(os.path.join(ziel, 'edge_r.png'))
        m['edgeR'] = True
        for alt in os.listdir(ziel):                       # verwaiste Puls-Masken früherer Fassungen entfernen
            if alt.endswith(('-lit.png', '-half.png')) and alt[:-4] not in masken:
                os.remove(os.path.join(ziel, alt))
        for name, mk in masken.items():
            mk.speichern(os.path.join(ziel, name + '.png'))
        if masken:
            m['overlays'] = sorted(masken)
        m['lum'] = lum(b)
        with open(os.path.join(ziel, 'meta.json'), 'w', encoding='utf-8') as fh:
            json.dump(m, fh, ensure_ascii=False)
        print(fid, 'lum', m['lum'])


if __name__ == '__main__':
    main(sys.argv[1:])
