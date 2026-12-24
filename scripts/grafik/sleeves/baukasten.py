# -*- coding: utf-8 -*-
"""Baukasten der Sleeves: Szenen aus den Original-Ebenen der Motiv-XCFs (Repo PixelPartiesSprites).

Regeln (Spielgestalter 24.12.2026):
  • EIN Raster: 75×105 Zellen à 10 px. Ein Sprite-Pixel = eine Zelle, überall gleich (Figur, Hintergrund, Effekt, Rahmen).
  • Sprites, Hintergründe und Effekte kommen unverändert aus den XCFs: nicht skalieren, umfärben, abdunkeln, umranden.
    Erlaubt sind nur Ausschneiden, Platzieren, waagerecht Spiegeln.
  • Ein Rahmen für alle: gleiche Bauform, nur der Farbton (Metall + Edelstein, Palettenfarben) wechselt je Welt.
"""
import json
import os
import numpy as np
from PIL import Image
from xcf import Xcf

B, H, Z = 75, 105, 10          # Raster und Zellengröße (750×1050)
QUELLE = os.environ.get('SPRITES_DIR', '/home/user/pixelpartiessprites')
_docs, _ebenen = {}, {}


def ebene(datei, nr, box=None, flip=False):
    """Ebene `nr` aus Motive<datei>.xcf, auf ihren Inhalt beschnitten. box=(x0,y0,x1,y1) schneidet daraus aus."""
    k = (datei, nr)
    if k not in _ebenen:
        if datei not in _docs:
            _docs[datei] = Xcf(os.path.join(QUELLE, 'Motive%s.xcf' % datei))
        d = _docs[datei]
        a = d.rgba(d.layers[nr])
        ys, xs = np.where(a[..., 3] > 0)
        _ebenen[k] = Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    im = _ebenen[k]
    if box:
        im = im.crop(box)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def karte(datei, nrn, x0, y0, b=B, h=H):
    """Mehrere Ebenen (unterste zuerst) in ihrer Lage im XCF übereinandergelegt, Ausschnitt b×h ab (x0, y0).
    Eintrag als Zahl oder (nr, deckkraft 0–255); Vorgabe ist die Deckkraft der Ebene."""
    if datei not in _docs:
        _docs[datei] = Xcf(os.path.join(QUELLE, 'Motive%s.xcf' % datei))
    d = _docs[datei]
    aus = Image.new('RGBA', (b, h), (0, 0, 0, 0))
    for n in nrn:
        n, deck = n if isinstance(n, tuple) else (n, d.layers[n].opacity)
        a = d.rgba(d.layers[n])
        if deck < 255:
            a[..., 3] = a[..., 3].astype(int) * deck // 255
        lage = Image.new('RGBA', (b, h), (0, 0, 0, 0))
        lage.paste(Image.fromarray(a), (d.layers[n].x - x0, d.layers[n].y - y0))
        aus.alpha_composite(lage)
    return aus


HIER = os.path.dirname(os.path.abspath(__file__))


def held(slug, bild=0, flip=False):
    """Einzelbild aus dem Idle-Sheet eines Helden (data/hero-animations), auf den Inhalt beschnitten."""
    p = os.path.join(HIER, '..', '..', '..', 'data', 'hero-animations', slug)
    with open(p + '.json', encoding='utf-8') as fh:
        m = json.load(fh)
    im = Image.open(p + '.png').convert('RGBA')
    im = im.crop((bild * m['frameWidth'], 0, (bild + 1) * m['frameWidth'], m['frameHeight']))
    im = im.crop(im.getbbox())
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def quelle(name):
    return Image.open(os.path.join(HIER, 'quellen', name + '.png')).convert('RGBA')


class Szene:
    def __init__(s, grund=(0, 0, 0)):
        s.im = Image.new('RGBA', (B, H), tuple(grund) + (255,))

    def setz(s, im, x, y):
        """Linke obere Ecke auf Zelle (x, y); darf über den Rand ragen."""
        lage = Image.new('RGBA', (B, H), (0, 0, 0, 0))
        lage.paste(im, (x, y))
        s.im.alpha_composite(lage)
        return s

    def steh(s, im, mx, fuss):
        """Figur mittig auf Spalte mx, Füße auf Zeile fuss."""
        return s.setz(im, mx - im.width // 2, fuss - im.height + 1)


# Farbtöne des Rahmens: (Kontur, dunkel, mittel, hell, Glanz), Edelstein (dunkel, mittel, hell) — beim Bau auf data/palette.json gerastet
METALL = {
    'gold': ('#2a1400', '#7a4a00', '#d08a10', '#ffd000', '#fff2a0'),
    'silber': ('#10141c', '#4a5466', '#8c98ac', '#ccd6e4', '#ffffff'),
    'bronze': ('#1c0c04', '#5c2c10', '#a05a28', '#d89050', '#ffd8a0'),
    'eisen': ('#08080c', '#2c2c36', '#565664', '#8a8a9a', '#c8c8d4'),
}
STEIN = {
    'rot': ('#600000', '#d01818', '#ff9090'), 'blau': ('#001860', '#1860e0', '#90d0ff'),
    'gruen': ('#003c10', '#18a838', '#a0ff90'), 'lila': ('#300060', '#9030e0', '#e0a0ff'),
    'orange': ('#702000', '#ff7a10', '#ffe070'), 'rosa': ('#700040', '#f040a0', '#ffc0e0'),
    'tuerkis': ('#004048', '#10b0b8', '#b0fff0'),
}


def rahmen(im, metall, stein, palette):
    """Vier Zellen breiter Rahmen, Eckplatten mit Edelstein, je ein Niet in der Seitenmitte."""
    k, d, m, h, g = [palette(c) for c in METALL[metall]]
    s0, s1, s2 = [palette(c) for c in STEIN[stein]]
    p = im.load()

    def ring(n, oben, unten):
        for x in range(n, B - n):
            p[x, n] = oben; p[x, H - 1 - n] = unten
        for y in range(n, H - n):
            p[n, y] = oben; p[B - 1 - n, y] = unten
    ring(0, k, k); ring(1, h, m); ring(2, m, d); ring(3, k, k)
    ecke = ['kkkkkkkk', 'kghhhhmk', 'khkkkkdk', 'khkzykdk', 'khkyxkdk', 'khkkkkdk', 'kmdddddk', 'kkkkkkk.']
    F = {'k': k, 'd': d, 'm': m, 'h': h, 'g': g, 'x': s0, 'y': s1, 'z': s2}
    n = len(ecke)
    for ox, oy, fx, fy in ((0, 0, 0, 0), (B - n, 0, 1, 0), (0, H - n, 0, 1), (B - n, H - n, 1, 1)):
        for y in range(n):
            for x in range(n):
                c = ecke[y][x]
                # Außenform spiegeln, Licht (oben links) und Stein bleiben gleich gerichtet
                spiegel = ecke[n - 1 - y if fy else y][n - 1 - x if fx else x]
                if spiegel == '.':
                    continue
                p[ox + x, oy + y] = F['k' if c == '.' else c]
    for x in range(B // 2 - 3, B // 2 + 4):                      # Schilde oben/unten mittig
        for y0 in (0, H - 5):
            for y in range(5):
                rand = x in (B // 2 - 3, B // 2 + 3) or y in (0, 4)
                p[x, y0 + y] = k if rand else h if y == 1 else d if y == 3 else m
    for y0 in (0, H - 5):
        p[B // 2, y0 + 2] = s1; p[B // 2 - 1, y0 + 2] = s2; p[B // 2 + 1, y0 + 2] = s0
    return im


def fertig(szene, metall, stein, palette):
    im = rahmen(szene.im.copy(), metall, stein, palette).convert('RGB')
    return im.resize((B * Z, H * Z), Image.NEAREST)
