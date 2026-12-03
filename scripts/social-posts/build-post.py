#!/usr/bin/env python3
"""Instagram-Post für einen Hero: Karte im Pixel-Rahmen, Sprite ragt heraus, loopend animiert.

Aufruf (aus dem Repo-Root):
    python3 scripts/social-posts/build-post.py zsos-ssar-the-serpent-warlord 

Erzeugt in scripts/social-posts/out/<slug>/:
    post.png        Standbild 1080×1350 (4:5)
    post.mp4        Loop 1080×1350 mit Musik (Feed-Video)
    frames/         Einzelbilder eines Loops (nur Arbeitsdateien)

Alle Maße sind Vielfache eines Rasters von 7 px: die Karte (750 px, 10 px je Kartenpixel) wird
mit BOX auf 525 px verkleinert (10 → 7 px je Kartenpixel, Blockkanten bleiben scharf), der Sprite
ganzzahlig auf 14 px je Sprite-Pixel (= 2 Raster) hochskaliert.
"""
import argparse
import os
import colorsys
import json
import math
import random
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

if '--format' in sys.argv and sys.argv[sys.argv.index('--format') + 1] == 'reel':
    os.environ['PP_CANVAS_H'] = '1920'          # muss vor `import pxcommon` gesetzt sein

import fx
import ornaments
from pxcommon import BAYER4, H, INK, NAVY, U, W, WHITE, mix

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
OUT = HERE / 'out'

SPRITE_PX = 14             # px je Sprite-Pixel (2 Raster)
CARD_W, CARD_H = 525, 735  # Karte (750×1050 · 0,7)

# ── Hilfen ────────────────────────────────────────────────────────────────────

def slugify(n):
    import re
    return re.sub(r'^-+|-+$', '', re.sub(r'[^a-z0-9]+', '-', str(n).lower()))


def hexcol(s):
    s = s.lstrip('#')
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


def accent_from_sprite(sheet, meta):
    """Dominanter, kräftiger Farbton des Sprites (Hue-Histogramm, gewichtet nach Sättigung·Helligkeit)."""
    fw, n = meta['frameWidth'], meta['frames']
    a = np.asarray(sheet.convert('RGBA'), dtype=np.float32) / 255.0
    px = a.reshape(-1, 4)
    for thr in (0.9, 0.5, 0.05):                 # durchscheinende Sprites (Geister) haben kaum volle Deckkraft
        sel = px[px[:, 3] > thr][:, :3]
        if len(sel) >= 20:
            break
    px = sel
    if len(px) == 0:
        return (120, 200, 255)
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in px[::3]])
    ok = (hsv[:, 1] > 0.35) & (hsv[:, 2] > 0.3)
    if not ok.any():
        return (120, 200, 255)
    h = hsv[ok]
    w = h[:, 1] * h[:, 2]
    hist = np.zeros(24)
    for hh, ww in zip(h[:, 0], w):
        hist[int(hh * 24) % 24] += ww
    b = int(hist.argmax())
    sel = (np.floor(h[:, 0] * 24).astype(int) % 24) == b
    hue = float(np.average(h[sel, 0], weights=w[sel]))
    r, g, bl = colorsys.hsv_to_rgb(hue, 0.62, 0.95)
    return (int(r * 255), int(g * 255), int(bl * 255))


# ── Pixel-Schrift ("Pixel Intv", wie auf den Karten) ──────────────────────────
FONT_PATH = ROOT / 'data' / 'Pixel Intv.otf'
_FONT_CACHE = {}


def pixel_text_mask(text):
    """Text als 1-Bit-Maske in Schrift-Pixeln (ein Schrift-Pixel = 1 Maskenpixel)."""
    if text in _FONT_CACHE:
        return _FONT_CACHE[text]
    ss = 8
    font = ImageFont.truetype(str(FONT_PATH), 10.24 * ss)
    l, t, r, b = font.getbbox(text)
    canvas = Image.new('L', (r + ss * 4, (b - t) + ss * 4), 0)
    ImageDraw.Draw(canvas).text((ss * 2, ss * 2 - t), text, font=font, fill=255)
    arr = np.asarray(canvas)
    h, w = arr.shape
    ys = np.arange(ss // 2, h, ss)
    xs = np.arange(ss // 2, w, ss)
    small = (arr[np.ix_(ys, xs)] > 127).astype(np.uint8) * 255
    im = Image.fromarray(small, 'L')
    bb = im.getbbox()
    im = im.crop(bb) if bb else im
    _FONT_CACHE[text] = im
    return im


def draw_text(img, text, scale, xy, color=WHITE, outline=INK, shadow=None, anchor='mm'):
    """Pixel-Text (scale px je Schrift-Pixel) mit Kontur (1 Schrift-Pixel) und optionalem Schatten."""
    m = pixel_text_mask(text)
    big = m.resize((m.width * scale, m.height * scale), Image.NEAREST)
    pad = scale
    base = Image.new('L', (big.width + pad * 2, big.height + pad * 2), 0)
    base.paste(big, (pad, pad))
    edge = base.filter(ImageFilter.MaxFilter(scale * 2 + 1))
    w, h = base.size
    x, y = xy
    if anchor[0] == 'm':
        x -= w // 2
    elif anchor[0] == 'r':
        x -= w
    if anchor[1] == 'm':
        y -= h // 2
    elif anchor[1] == 'b':
        y -= h
    x, y = int(x), int(y)
    if shadow:
        sh = Image.new('RGBA', (w, h), shadow + (255,))
        sm = base.point(lambda v: 255 if v else 0)
        img.paste(sh, (x + scale, y + scale), sm)
    if outline:
        img.paste(Image.new('RGBA', (w, h), outline + (255,)), (x, y), edge.point(lambda v: 255 if v else 0))
    img.paste(Image.new('RGBA', (w, h), color + (255,)), (x, y), base.point(lambda v: 255 if v else 0))
    return (x, y, w, h)


# ── Hintergrund ───────────────────────────────────────────────────────────────


def dither_ramp(v, ramp, cell):
    """v ∈ [0,1] (Form H×W in Pixeln) → Farbbild; Ordered Dithering mit Zellen von `cell` px."""
    h, w = v.shape
    ch, cw = h // cell, w // cell
    vs = v[cell // 2::cell, cell // 2::cell][:ch, :cw]
    th = np.tile(BAYER4, (ch // 4 + 1, cw // 4 + 1))[:ch, :cw]
    n = len(ramp) - 1
    q = np.clip(np.floor(vs * n + th), 0, n).astype(int)
    pal = np.array(ramp, dtype=np.uint8)
    small = pal[q]
    return np.repeat(np.repeat(small, cell, axis=0), cell, axis=1)


class Background:
    """Dithering-Verlauf mit Spotlight und langsam rotierendem Strahlenkranz (Loop = ein Strahlenpaar)."""
    RAYS = 8                      # Strahlenpaare (hell+dunkel) rund um den Mittelpunkt

    def __init__(self, accent, center, blood=False):
        h, sat, val = colorsys.rgb_to_hsv(*[c / 255 for c in accent])
        deep = tuple(int(c * 255) for c in colorsys.hsv_to_rgb(h, 0.78, 0.66))
        self.ramp = [mix(NAVY, deep, t) for t in (0.03, 0.14, 0.27, 0.42, 0.58, 0.78)]
        if blood:                                                         # Blut-Look: fast schwarz bis dunkles Blutrot
            self.ramp = [mix((7, 2, 4), (146, 6, 26), t) for t in (0.03, 0.14, 0.27, 0.42, 0.58, 0.78)]
        ch, cw = -(-H // U), -(-W // U)          # aufgerundet, danach auf W×H beschnitten
        ys = (np.arange(ch) * U + U / 2).astype(np.float32)
        xs = (np.arange(cw) * U + U / 2).astype(np.float32)
        yy, xx = np.meshgrid(ys, xs, indexing='ij')
        dx, dy = xx - center[0], yy - center[1]
        d = np.sqrt((dx / 760) ** 2 + (dy / 820) ** 2)
        self.glow = np.clip(1 - d, 0, 1) ** 1.1
        self.ang = np.arctan2(dy, dx)
        self.base = 0.04 + 0.10 * (yy / H) + 0.50 * self.glow
        self.th = np.tile(BAYER4, (ch // 4 + 1, cw // 4 + 1))[:ch, :cw]
        # festes Punktraster
        dots = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        dd = ImageDraw.Draw(dots)
        dotc = mix(self.ramp[3], accent, 0.35) + (255,)
        step = 9 * U
        for row, y in enumerate(range(2 * U, H, step)):
            for x in range(2 * U + (step // 2 // U * U if row % 2 else 0), W, step):
                dd.rectangle([x, y, x + U - 1, y + U - 1], fill=dotc)
        self.dots = dots
        self.border = ornaments.post_border(accent, (W, H))

    def frame(self, t):
        ray = np.sin((self.ang * self.RAYS + t * 2 * math.pi) )          # t: 0…1 = ein Strahlenpaar weiter
        ray = np.where(ray > 0, 1.0, 0.0)
        v = self.base + 0.26 * ray * np.clip(self.glow * 2.2, 0, 1)
        n = len(self.ramp) - 1
        q = np.clip(np.floor(np.clip(v, 0, 1) * n + self.th), 0, n).astype(int)
        small = np.array(self.ramp, dtype=np.uint8)[q]
        img = np.repeat(np.repeat(small, U, axis=0), U, axis=1)
        im = Image.fromarray(img[:H, :W], 'RGB').convert('RGBA')
        im.alpha_composite(self.dots)
        im.alpha_composite(self.border)
        return im


# ── Rahmen ────────────────────────────────────────────────────────────────────

def bevel_frame(size, accent, thick=32):
    """Pixel-Rahmen mit Fase (hell oben/links, dunkel unten/rechts), Innenkontur und Eck-Nieten."""
    w, h = size
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    light = mix(accent, WHITE, 0.45)
    main = accent
    dark = mix(accent, INK, 0.55)
    deep = mix(accent, INK, 0.8)
    # Stufenecken: Rechteck mit abgeschnittener 1-Raster-Ecke
    def rr(x0, y0, x1, y1, fill):
        d.rectangle([x0 + U, y0, x1 - U, y1], fill=fill)
        d.rectangle([x0, y0 + U, x1, y1 - U], fill=fill)
    rr(0, 0, w - 1, h - 1, INK)                                    # Außenkontur
    rr(U, U, w - 1 - U, h - 1 - U, main)
    # Fase: oben/links hell, unten/rechts dunkel (je 1 Raster)
    d.rectangle([2 * U, U, w - 1 - 2 * U, 2 * U - 1], fill=light)
    d.rectangle([U, 2 * U, 2 * U - 1, h - 1 - 2 * U], fill=light)
    d.rectangle([2 * U, h - 2 * U, w - 1 - 2 * U, h - 1 - U], fill=dark)
    d.rectangle([w - 2 * U, 2 * U, w - 1 - U, h - 1 - 2 * U], fill=dark)
    # zweite Rille (dunkel) innen
    inner = thick - 2 * U
    d.rectangle([inner, inner, w - 1 - inner, h - 1 - inner], fill=deep)
    # Innenkontur / Platz für Karte
    d.rectangle([thick - U, thick - U, w - thick + U - 1, h - thick + U - 1], fill=INK)
    d.rectangle([thick, thick, w - thick - 1, h - thick - 1], fill=(0, 0, 0, 0))
    # Eck-Nieten (3×3 Raster)
    for cx, cy in ((0, 0), (w - 3 * U, 0), (0, h - 3 * U), (w - 3 * U, h - 3 * U)):
        d.rectangle([cx, cy, cx + 3 * U - 1, cy + 3 * U - 1], fill=INK)
        d.rectangle([cx + U, cy + U, cx + 2 * U - 1, cy + 2 * U - 1], fill=light)
    return im


# ── Ebenen ────────────────────────────────────────────────────────────────────

LOGO_PX_DEFAULT = 3        # „Pixel Parties“-Banner: 3 px je Logo-Pixel (1017 px breit im Reel), seit dem Bakhm-Short der Standard für alle Posts/Reels


def tinted_logo(accent, px_per=LOGO_PX_DEFAULT, letters=None):
    logo = Image.open(ROOT / 'data' / 'logo.png').convert('RGBA')
    mask = Image.open(ROOT / 'data' / 'logo-tint-mask.png').convert('RGBA').split()[3]
    rgb = np.asarray(logo.convert('RGB'), dtype=np.float32)
    m = (np.asarray(mask, dtype=np.float32) / 255.0)[..., None]
    col = np.array(accent, dtype=np.float32) / 255.0
    out = rgb * (1 - m) + rgb * col * m
    if letters is not None:                                              # Schrift (reines Weiß, nicht im Lichtstreifen) umfärben, z. B. rote Buchstaben auf schwarzem Banner
        licht = np.asarray(Image.open(ROOT / 'data' / 'logo-licht-mask.png').convert('RGBA').split()[3]) > 0
        white = (rgb >= 250).all(axis=2) & ~licht
        out[white] = np.array(letters, dtype=np.float32)
    res = Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGB').convert('RGBA')
    res.putalpha(logo.split()[3])
    # Original: 4 px je Logo-Pixel → standardmäßig 2 px je Logo-Pixel (px_per = 3 → 3 px usw.)
    return res.resize((logo.width * px_per // 4, logo.height * px_per // 4), Image.NEAREST)


def body_mask(frame):
    """Alpha-Maske (0/255) von Körper und anhängenden Teilen. Sprite-eigene Funken und Splitter, die mehr als
    2 Sprite-Pixel vom Körper entfernt schweben, bekommen keine Outline (sonst steckt jeder in einem Kasten)."""
    a = np.asarray(frame.split()[3]) > 40
    h, w = a.shape
    seen = np.zeros((h, w), bool)
    comps = []
    for y0 in range(h):
        for x0 in range(w):
            if a[y0, x0] and not seen[y0, x0]:
                stack, comp = [(y0, x0)], []
                seen[y0, x0] = True
                while stack:
                    y, x = stack.pop()
                    comp.append((y, x))
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            yy, xx = y + dy, x + dx
                            if 0 <= yy < h and 0 <= xx < w and a[yy, xx] and not seen[yy, xx]:
                                seen[yy, xx] = True
                                stack.append((yy, xx))
                comps.append(comp)
    out = np.zeros((h, w), np.uint8)
    if not comps:
        return Image.fromarray(out, 'L')
    main = max(comps, key=len)
    near = np.zeros((h, w), np.uint8)
    for (y, x) in main:
        near[y, x] = 255
    near = np.asarray(Image.fromarray(near, 'L').filter(ImageFilter.MaxFilter(5))) > 0     # 2 Pixel Umkreis
    for comp in comps:
        if comp is main or any(near[y, x] for (y, x) in comp):
            for (y, x) in comp:
                out[y, x] = 255
    return Image.fromarray(out, 'L')


class Sprite:
    def __init__(self, hero_dir_slug, px=SPRITE_PX, base=None):
        self.px = px                       # px je Sprite-Pixel (gerade, damit die halben Pixel der Outline aufgehen)
        base = base or ROOT / 'data' / 'hero-animations'          # base: z. B. data/creature-animations für Kreaturen
        self.meta = json.loads((base / (hero_dir_slug + '.json')).read_text(encoding='utf-8'))
        self.sheet = Image.open(base / self.meta['sheet']).convert('RGBA')
        self.fw, self.fh, self.n = self.meta['frameWidth'], self.meta['frameHeight'], self.meta['frames']
        # deckende Unterkante / Oberkante über alle Frames
        a = np.asarray(self.sheet)[..., 3] > 160
        rows = np.where(a.any(axis=1))[0]
        self.top, self.bottom = int(rows.min()), int(rows.max()) + 1
        cols = np.where(a.any(axis=0))[0]
        xs = cols % self.fw
        self.left, self.right = int(xs.min()), int(xs.max()) + 1
        # sichtbare Ausdehnung (auch durchscheinende Teile, Alpha > 20): maßgeblich für die Größenwahl
        av = np.asarray(self.sheet)[..., 3] > 20
        vrows = np.where(av.any(axis=1))[0]
        vcols = np.where(av.any(axis=0))[0] % self.fw
        self.vtop, self.vbottom = int(vrows.min()), int(vrows.max()) + 1
        self.vleft, self.vright = int(vcols.min()), int(vcols.max()) + 1
        self.foot = self.meta.get('footY', self.bottom)
        # Ausrichtung: Gesichtsmitte (genau zwischen den Augen, `faceX` im Sheet-JSON, vom Spiel je Sheet vermessen) liegt
        # auf der Kartenmitte; `anchorX` hat Vorrang. Ohne beides: Mittel der Umriss-Mitten je Frame.
        mids = []
        for i in range(self.n):
            fx_ = np.nonzero(a[:, i * self.fw:(i + 1) * self.fw])[1]
            if fx_.size:
                mids.append((fx_.min() + fx_.max() + 1) / 2)
        self.center_x = float(self.meta.get('anchorX', self.meta.get('faceX', float(np.mean(mids)))))

        self._cache = {}

    def layers(self, i, light, dark):
        """(Umriss außen, Umriss innen, Sprite) für Frame i, alle auf dem Raster U.
        Der Umriss wird in halben Sprite-Pixeln (= U) auf einem 2×-Bild gewachsen und dann ×U skaliert.
        Ungerade Maßstäbe (z. B. 7): doppelt so groß rechnen (14) und mit NEAREST halbieren; jedes Sprite-Pixel bleibt exakt 7 px."""
        i %= self.n
        if i in self._cache:
            return self._cache[i]
        if self.px % 2:
            real = self.px
            self.px = real * 2
            self._ou = 2 * U
            try:
                self._cache.pop(i, None)
                od, ol, sp, pad = self._layers_even(i, light, dark)
            finally:
                self.px = real
                self._ou = U
            half = lambda im: im.resize((im.width // 2, im.height // 2), Image.NEAREST)
            res = (half(od), half(ol), half(sp), pad // 2)
            self._cache[i] = res
            return res
        return self._layers_even(i, light, dark)

    def _layers_even(self, i, light, dark):
        ou = getattr(self, '_ou', U)
        f = self.sheet.crop((i * self.fw, 0, (i + 1) * self.fw, self.fh))
        pad = max(3, -(-2 * U * 2 // self.px) + 1)
        f = pad_image(f, pad)
        body = body_mask(f)
        half = body.resize((body.width * 2, body.height * 2), Image.NEAREST)
        a = half
        half = f.resize((f.width * 2, f.height * 2), Image.NEAREST)

        hp = self.px // 2                                   # px je halbem Sprite-Pixel
        k_light = max(1, round(ou / hp))                     # Outline innen ≈ 7 px, außen ≈ 14 px (bei px=14: 1 und 2 halbe Pixel)
        k_dark = max(k_light + 1, round(2 * ou / hp))

        solid = a.point(lambda v: 0 if v else 255)           # überall außer auf dem Sprite selbst: durchscheinende Körper nicht weiß füllen

        def ring(k, color):
            g = ImageChops.darker(a.filter(ImageFilter.MaxFilter(2 * k + 1)), solid)
            im = Image.new('RGBA', half.size, color + (255,))
            im.putalpha(g)
            return im.resize((im.width * hp, im.height * hp), Image.NEAREST)

        res = (ring(k_dark, dark), ring(k_light, light), f.resize((f.width * self.px, f.height * self.px), Image.NEAREST), pad * self.px)
        self._cache[i] = res
        return res


def pad_image(img, pad):
    out = Image.new('RGBA', (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
    out.paste(img, (pad, pad))
    return out


def pixel_ellipse(w_units, h_units, color, alpha):
    """Flacher Bodenschatten aus Rasterquadraten."""
    im = Image.new('RGBA', (w_units * U, h_units * U), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for j in range(h_units):
        for i in range(w_units):
            nx = (i + 0.5 - w_units / 2) / (w_units / 2)
            ny = (j + 0.5 - h_units / 2) / (h_units / 2)
            if nx * nx + ny * ny <= 1:
                d.rectangle([i * U, j * U, i * U + U - 1, j * U + U - 1], fill=color + (alpha,))
    return im


# ── Partikel (nahtlos loopend) ────────────────────────────────────────────────

class Particles:
    def __init__(self, seed, accent, count, area, loop):
        r = random.Random(seed)
        self.loop = loop
        self.items = []
        light = mix(accent, WHITE, 0.55)
        for _ in range(count):
            kind = r.choices(['sq', 'sq2', 'plus'], [6, 2, 2])[0]
            self.items.append(dict(
                kind=kind,
                x=(r.randrange(area[0] // U, area[2] // U)) * U,
                y0=r.randrange(0, H // U) * U,
                cycles=r.choice([1, 1, 2]),
                sway=r.choice([0, 0, 1, 2]) * U,
                phase=r.random(),
                color=r.choice([accent, accent, light, WHITE]),
            ))

    def draw(self, layer, f):
        d = ImageDraw.Draw(layer)
        t = f / self.loop
        for p in self.items:
            y = (p['y0'] - p['cycles'] * H * t) % H
            y = int(y // U) * U
            x = p['x'] + (int(math.sin((t + p['phase']) * 2 * math.pi) * p['sway'] / U) * U if p['sway'] else 0)
            twinkle = int((t * 4 * p['cycles'] + p['phase'] * 4)) % 4
            c = p['color'] + (255 if twinkle != 3 else 130,)
            if p['kind'] == 'sq':
                d.rectangle([x, y, x + U - 1, y + U - 1], fill=c)
            elif p['kind'] == 'sq2':
                d.rectangle([x, y, x + 2 * U - 1, y + 2 * U - 1], fill=c)
            else:  # Plus-Funkeln, atmet in 4 Stufen
                s = [0, 1, 2, 1][twinkle]
                d.rectangle([x - s * U, y, x + (s + 1) * U - 1, y + U - 1], fill=c)
                d.rectangle([x, y - s * U, x + U - 1, y + (s + 1) * U - 1], fill=c)


# ── Hauptprogramm ─────────────────────────────────────────────────────────────

def choose_px(spr, cfg):
    """Maßstab so wählen, dass die deckende Figur gut ins Layout passt: 14 px (= 2 Kartenpixel), wenn Höhe
    300…540 px und Breite ≤ 760 px bleiben; sonst der größte gerade Maßstab, der in 540 × 760 passt."""
    if 'px' in cfg:
        return int(cfg['px'])
    ow = spr.vright - spr.vleft
    oh = max(1, max(spr.foot, spr.vbottom) - spr.vtop)
    if 300 <= oh * SPRITE_PX <= 540 and ow * SPRITE_PX <= 760:
        return SPRITE_PX
    best = 4
    for px in range(4, 29, 2):
        if oh * px <= 540 and ow * px <= 760:
            best = px
    return best


def pick_music_start(path, window, lo=2.0, hi=75.0):
    """Beginn des energiereichsten Fensters (mittlere Lautstärke) im Stück, damit kein leiser Anfang gewählt wird."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
    step = 4000                                          # 0,5-s-Blöcke
    n = len(x) // step
    rms = np.sqrt((x[:n * step].reshape(n, step) ** 2).mean(axis=1))
    w = int(round(window / 0.5))
    best, best_v = lo, -1.0
    for i in range(int(lo / 0.5), min(n - w, int(hi / 0.5))):
        v = rms[i:i + w].mean()
        if v > best_v:
            best, best_v = i * 0.5, v
    return best


def snap_to_onset(path, start, back=1.5, fwd=3.5):
    """Verschiebt den Musikstart auf den kräftigsten Einsatz (Schlag) in [start − back, start + fwd], damit gleich in der ersten
    Bildsekunde ein Schlag sitzt statt eines Auftakts."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
    step = 160                                                   # 20-ms-Blöcke
    n = len(x) // step
    rms = np.sqrt((x[:n * step].reshape(n, step) ** 2).mean(axis=1))
    best, best_v = start, -1.0
    for i in range(max(6, int((start - back) / 0.02)), min(n - 1, int((start + fwd) / 0.02))):
        v = rms[i] - rms[i - 6:i].mean()                         # Anstieg gegenüber den letzten 120 ms
        if v > best_v:
            best, best_v = i * 0.02, v
    return max(0.0, best - 0.02)


def mix_audio(music, m_start, dur, events, out_file, boost_db=4.0):
    """Musik (ab m_start, mit Ausblenden und Lautheitsnormierung wie sonst) plus Soundeffekte aus public/sounds zu einer Tonspur mischen.
    events = [(Sekunde im Video, Dateiname ohne .ogg, Lautstärke in dB)]."""
    snd = ROOT / 'public' / 'sounds'
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(m_start), '-t', f'{dur:.3f}', '-i', str(music)]
    chains = [f'[0:a]afade=t=out:st={dur - 1.2:.2f}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[m]']
    labels = ['[m]']
    for k, ev in enumerate(events, start=1):
        t, name, db = ev[:3]
        rate = ev[3] if len(ev) > 3 else 1.0                          # Tonhöhe/Tempo (asetrate): > 1 = höher und schneller
        trim = ev[4] if len(ev) > 4 else None                         # nur den Anfang des Sounds verwenden (Sekunden)
        cmd += ['-i', str(snd / f'{name}.ogg')]
        ms = int(round(t * 1000))
        f = f'[{k}:a]aresample=48000'
        if trim:
            f += f',atrim=0:{trim},asetpts=PTS-STARTPTS'
        if rate != 1.0:
            f += f',asetrate={int(48000 * rate)},aresample=48000'
        eff = (trim or 1.0) / rate
        if trim:
            f += f',afade=t=out:st={max(0.0, eff - 0.12):.3f}:d=0.12'
        f += f',aformat=channel_layouts=stereo,volume={db + boost_db}dB,adelay={ms}|{ms}[s{k}]'
        chains.append(f)
        labels.append(f'[s{k}]')
    chains.append(''.join(labels) + f'amix=inputs={len(labels)}:duration=first:normalize=0,alimiter=limit=0.95,atrim=0:{dur:.3f}[a]')
    cmd += ['-filter_complex', ';'.join(chains), '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', str(out_file)]
    subprocess.run(cmd, check=True)
    return out_file


def music_path(card_name, override):
    """Musik: ausdrückliche Datei, sonst wie im Spiel (server.js `bgmSlugForHero`): längste zusammenhängende Wortfolge des
    Namens, für die `public/music/bgm_<slug>.ogg` existiert (so findet „Luna Pele“ `bgm_lunapele.ogg`)."""
    base = ROOT / 'public' / 'music'
    if override:                                   # Dateiname in public/music oder Pfad ab Repo-Wurzel (enthält „/")
        return ROOT / override if '/' in override else base / override
    toks = [''.join(ch for ch in w.lower() if ch.isalnum()) for w in card_name.replace(',', ' ').replace("'", ' ').split()]
    toks = [t for t in toks if t]
    best = None
    for i in range(len(toks)):
        for j in range(i + 1, len(toks) + 1):
            cand = ''.join(toks[i:j])
            if (base / f'bgm_{cand}.ogg').exists() and (best is None or len(cand) > len(best)):
                best = cand
    return base / f'bgm_{best}.ogg' if best else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('slug')
    ap.add_argument('--format', choices=['post', 'reel'], default='post', help='post = Feed 1080×1350, reel = 1080×1920')
    ap.add_argument('--accent')
    ap.add_argument('--duration', type=float, default=None, help='Mindestlänge des MP4 in Sekunden (Standard: Post 30, Reel 15)')
    ap.add_argument('--themes', help='Partikel-Themen, kommagetrennt (poison, fire, heal, arcane, fight, ice, stars); sonst automatisch')
    ap.add_argument('--music')
    ap.add_argument('--music-start', type=float, default=None, help='Startzeit im Stück; ohne Angabe: Wert aus hero-themes.json (musicStart), sonst das energiereichste Fenster')
    ap.add_argument('--no-video', action='store_true')
    ap.add_argument('--cover-only', type=int, default=None, metavar='FRAME', help='nur dieses eine Bild rendern (schnelle Vorschau) und als preview-<slug>.png ablegen')
    ap.add_argument('--clean', action='store_true', help='Einzelbilder nach dem Kodieren löschen (spart Platz)')
    ap.add_argument('--intro', choices=['on', 'off'], default=None, help='Einblenden am Anfang (Standard: Reel an, Post aus)')
    ap.add_argument('--feet', type=int, default=None, help='Standlinie des Sprites, px ab Kartenoberkante')
    ap.add_argument('--shadow-dy', type=int, default=None, help='Schatten um so viele px tiefer setzen (überschreibt shadowDy aus hero-themes.json)')
    ap.add_argument('--logo-px', type=int, default=None, help='Pixelgröße des Logos (px je Logo-Pixel, Standard 3), überschreibt logoPx aus hero-themes.json')
    ap.add_argument('--logo-dy', type=int, default=None, help='Logo um so viele px tiefer setzen (z. B. damit es im 3:4-Ausschnitt des Instagram-Rasters voll sichtbar ist), überschreibt logoDy aus hero-themes.json')
    ap.add_argument('--head-top', type=int, default=None, help='Sprite so setzen, dass seine Oberkante bei y (px ab Bildoberkante) liegt, überschreibt feet/eyeAt')
    ap.add_argument('--px', type=int, default=None, help='Maßstab des Sprites (px je Sprite-Pixel), überschreibt hero-themes.json')
    ap.add_argument('--punch', action='store_true', help='Kraftvoller Start: die erste halbe Sekunde mit Bildschirmwackeln, Druckwelle und Blitz, Musik ohne Einblenden und auf einen Schlag der Musik geschnitten')
    ap.add_argument('--wind', action='store_true', help='Wind-Look (windfx.py): Tornado hinter der Karte, wirbelnde Blätter und Kleinteile, Böen, flatterndes Banner (auch über wind in hero-themes.json)')
    ap.add_argument('--no-sfx', action='store_true', help='Ohne Soundeffekte aus public/sounds (nur Musik), auch wenn die Show welche vorsieht')
    ap.add_argument('--show', choices=['none', 'mini'], default=None, help='Einmalige Show über das ganze Video statt einer Schleife: mini = Cat-Army (minishow.py), überschreibt show aus hero-themes.json')
    ap.add_argument('--shift-time', type=float, default=None, help='Dauer der Silhouetten-Sequenz (Opener shift) in Sekunden bis zum Auftauchen des Helden (Standard 1,6), überschreibt shiftTime aus hero-themes.json')
    ap.add_argument('--horror', action='store_true', help='Horror-Look: entsättigt, Vignette, Lichtflackern und Bildstörungen (auch über horror in hero-themes.json)')
    ap.add_argument('--heart-time', type=float, default=None, help='Dauer der Herz-Phase des Openers in Sekunden bis zur Detonation (Standard 0,62; kürzer = der Held kommt früher ins Bild), überschreibt heartTime aus hero-themes.json')
    ap.add_argument('--opener', choices=['none', 'heart', 'storm', 'shift', 'wind'], default=None, help='Eigener Start-Effekt statt der Standard-Druckwelle: heart = großes Flammenherz, das detoniert; storm = Gewitterwolke, in die ein Blitz einschlägt; shift = flackernde Silhouetten anderer Helden, dann zeigt sich der Held; wind = Blätterwand, die weggeweht wird; alle geben den Helden frei (überschreibt opener aus hero-themes.json)')
    args = ap.parse_args()
    reel = args.format == 'reel'
    tag = args.format
    intro_on = (args.intro == 'on') if args.intro else reel
    punch_on = args.punch
    first_on = None                        # wird unten gesetzt, sobald hero_cfg (und damit opener) bekannt ist
    duration = args.duration if args.duration else (15.0 if reel else 30.0)
    oy = 180 if reel else 0                  # Reel: Inhalt höher, unten bleibt Platz für die Oberfläche (Beschreibung, Knöpfe)

    spr = Sprite(args.slug)
    card_name = spr.meta['hero']
    hero_cfg = json.loads((HERE / 'hero-themes.json').read_text(encoding='utf-8')).get(card_name, {})
    opener = args.opener or hero_cfg.get('opener') or 'none'
    args_opener = opener
    opener_on = opener in ('heart', 'storm', 'shift', 'wind')
    aliceshow_on = bool(hero_cfg.get('aliceshow'))                            # Alice-Show (alicefx.AliceShow): nutzt dieselbe Schnittstelle wie die Wind-Show
    barrageshow_on = bool(hero_cfg.get('barrageshow'))                        # Spell-Barrage (barragefx.BarrageShow, Tazune): neues Format ohne Untertitel
    polshow_on = bool(hero_cfg.get('polshow'))                                # Verschmutzungs-Show (polfx.PollutionShow, Victorica)
    projshow_on = bool(hero_cfg.get('projshow'))                              # Projektions-Show (projfx.ProjShow, Idej Lord Daiyo)
    deepshow_on = bool(hero_cfg.get('deepshow'))                              # Tiefsee-Show (deepfx.DeepShow, Siphem)
    creashow_on = bool(hero_cfg.get('creashow'))                              # Schöpfungs-Show (creafx.CreaShow, Crestina)
    fireshow_on = bool(hero_cfg.get('fireshow'))                              # Brand-Show (lunafx.FireShow, Luna Pele)
    planshow_on = bool(hero_cfg.get('planshow'))                              # Negations-Show (natasfx.PlanShow, Natas)
    wallshow_on = bool(hero_cfg.get('wallshow'))                              # Mauer-Show (wallfx.WallShow, Layn)
    flowshow_on = bool(hero_cfg.get('flowshow'))                              # Wasser-Show (flowfx.FlowShow, Mizune)
    journeyshow_on = bool(hero_cfg.get('journeyshow'))                        # Reise-Show (journeyfx.JourneyShow, Tarleinn)
    timeshow_on = bool(hero_cfg.get('timeshow'))                              # Zeit-Show (timefx.TimeShow, Zi)
    thiefshow_on = bool(hero_cfg.get('thiefshow'))                            # Diebes-Show (thieffx.ThiefShow, Key)
    bootshow_on = bool(hero_cfg.get('bootshow'))                              # Boot-Show (nerofx.BootShow, Nero Zira)
    stormshow_on = bool(hero_cfg.get('stormshow'))                            # Sturm-Show (stormfx.StormShow, Kazena)
    voidshow_on = bool(hero_cfg.get('voidshow'))                              # Void-Show (voidfx.VoidShow, Null)
    ghostshow_on = bool(hero_cfg.get('ghostshow'))                            # Geister-Show (ghostfx.GhostShow, Hel)
    coolshow_on = bool(hero_cfg.get('coolshow'))                              # Gewitter-Show (coolfx.CoolShow, Thorad)
    armsshow_on = bool(hero_cfg.get('armsshow'))                              # Waffen-Show (armsfx.ArmsShow, Toras)
    webshow_on = bool(hero_cfg.get('webshow'))                                # Netz-Show (webfx.WebShow, Alleria)
    cosmosshow_on = bool(hero_cfg.get('cosmosshow'))                          # Kosmos-Show (cosmosfx.CosmosShow, Argos)
    hopshow_on = bool(hero_cfg.get('hopshow'))                                # Hüpf-Show (hopfx.HopShow, Ghuanjun)
    rockshow_on = bool(hero_cfg.get('rockshow'))                              # Konzert-Show (rockfx.ConcertShow, Elana)
    rootshow_on = bool(hero_cfg.get('rootshow'))                              # Wurzel-Show (rootfx.RootShow, Kyli)
    iceshow_on = bool(hero_cfg.get('iceshow'))                                # Eis-Show (icefx.IceShow, Broghan)
    windshow_on = bool(hero_cfg.get('windshow')) or aliceshow_on or iceshow_on or rootshow_on or rockshow_on or hopshow_on or cosmosshow_on or webshow_on or armsshow_on or coolshow_on or ghostshow_on or voidshow_on or stormshow_on or bootshow_on or thiefshow_on or timeshow_on or journeyshow_on or flowshow_on or wallshow_on or planshow_on or fireshow_on or creashow_on or deepshow_on or projshow_on or polshow_on or barrageshow_on              # Show mit Zeitleiste (windfx.WindShow / alicefx.AliceShow) statt Schleife
    wind_on = args.wind or bool(hero_cfg.get('wind')) or windshow_on
    horror_on = args.horror or bool(hero_cfg.get('horror'))
    show_on = (args.show or hero_cfg.get('show') or 'none') == 'mini'
    if opener_on:
        punch_on = False                   # der Opener ersetzt die Standard-Druckwelle
    first_on = intro_on or punch_on or opener_on or show_on        # die erste Schleife wird gesondert gerendert (Einblenden und/oder Start-Effekt)
    if args.px:
        hero_cfg['px'] = args.px
    if args.shadow_dy is not None:
        hero_cfg['shadowDy'] = args.shadow_dy
    out = OUT / args.slug
    fdir = out / f'frames-{tag}'
    fdir.mkdir(parents=True, exist_ok=True)

    # Karte vom Spiel-Renderer
    card_png = out / 'card.png'
    if not card_png.exists():
        subprocess.run(['node', str(HERE / 'render-card.js'), card_name, str(card_png)] + ([json.dumps(hero_cfg['card'])] if hero_cfg.get('card') else []), check=True)
    card = Image.open(card_png).convert('RGBA').resize((CARD_W, CARD_H), Image.BOX)

    accent = hexcol(args.accent or hero_cfg['accent']) if (args.accent or hero_cfg.get('accent')) else accent_from_sprite(spr.sheet, spr.meta)
    print('Akzent', '#%02x%02x%02x' % accent)

    # Zeitraster: Videoframes je Sprite-Frame so, dass fps in 24…60 liegt
    frame_ms = spr.meta['frameMs']
    per = math.ceil(24 * frame_ms / 1000)
    fps = Fraction(per * 1000, frame_ms)
    loop = spr.n * per
    print(f'{spr.n} Sprite-Frames à {frame_ms} ms → {per} Videoframes je Frame, {float(fps):.2f} fps, Loop {loop} Frames')

    # Layout (alles Vielfache von U; Plattenkante = Kartenkante ± plate_pad)
    plate_pad = 6 * U
    card_x = 40 * U                      # 280 px (Karte 525 px breit → ±2,5 px aus der Mitte)
    card_y = 48 * U + oy                 # 336 px (Post)
    plate = bevel_frame((CARD_W + 2 * plate_pad, CARD_H + 2 * plate_pad), accent, plate_pad)
    plate_x, plate_y = card_x - plate_pad, card_y - plate_pad
    bg = Background(accent, (W // 2, card_y + CARD_H // 2), bool(hero_cfg.get('blood')))

    # Zwei Ebenen, damit sie beim Einblenden nacheinander erscheinen können:
    # A = Platte, Karte, Schnörkel, Logo; B = Name, Beiname, Trennlinien, Link-Schild
    mid_a = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    mid_a.alpha_composite(plate, (plate_x, plate_y))
    mid_a.alpha_composite(card, (card_x, card_y))
    orn, gems = ornaments.frame_ornaments(plate_x, plate_y, plate.width, plate.height, accent, (W, H))
    mid_a.alpha_composite(orn)
    lum = 0.3 * accent[0] + 0.59 * accent[1] + 0.11 * accent[2]
    ui_accent = accent if lum >= 110 else mix(accent, WHITE, 0.4)       # sehr dunkle Akzente (z. B. Horror-Rot): Beiname und Link-Schild aufhellen, damit sie lesbar bleiben
    ui_text = hexcol(hero_cfg['uiText']) if hero_cfg.get('uiText') else None            # abweichende Schriftfarbe des Interface (z. B. Rot auf Schwarz)
    logo = tinted_logo(accent, args.logo_px or hero_cfg.get('logoPx', LOGO_PX_DEFAULT), ui_text)
    name_front = bool(hero_cfg.get('nameFront'))            # Name/Beiname/Link-Schild vor dem Sprite (bei sehr großen, tiefen Sprites)
    logo_front = bool(hero_cfg.get('logoFront'))            # Logo vor dem Sprite (bei Helden, die es überragen)
    logo_layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    logo_layer.alpha_composite(logo, ((W - logo.width) // 2, 40 + oy + (args.logo_dy if args.logo_dy is not None else hero_cfg.get('logoDy', 0))))
    if not logo_front and not show_on and not wind_on:
        mid_a.alpha_composite(logo_layer)
    mid_b = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    parts = card_name.split(',', 1)
    short = hero_cfg.get('name', parts[0]).upper()
    sub = hero_cfg.get('title', parts[1].strip() if len(parts) > 1 else '').upper()
    name_y, sub_y = (1238 + oy, 1295 + oy) if sub else (1252 + oy, 0)
    scale = next((sc for sc in (8, 7, 6, 5, 4) if pixel_text_mask(short).width * sc <= 640), 4)   # lange Namen kleiner setzen
    nx, ny, nw, nh = draw_text(mid_b, short, scale, (W // 2, name_y), color=ui_text or WHITE, outline=None, shadow=mix(accent, INK, 0.45))
    dl = max(4, min(16, (nx - 2 * U - 4 * U - 5 * U) // U))
    ornaments.place_divider(mid_b, accent, nx - 2 * U, name_y - U, dl, -1)
    ornaments.place_divider(mid_b, accent, nx + nw + 2 * U, name_y - U, dl, 1)
    if sub:
        sub_scale = 3 if pixel_text_mask(sub).width * 3 <= 640 else 2
        sx_, sy_, sw_, sh_ = draw_text(mid_b, sub, sub_scale, (W // 2, sub_y), color=ui_text or ui_accent, outline=None, shadow=INK)
        ornaments.place_divider(mid_b, accent, sx_ - 2 * U, sub_y - U // 2, 9, -1, thick=1, gem_r=1)
        ornaments.place_divider(mid_b, accent, sx_ + sw_ + 2 * U, sub_y - U // 2, 9, 1, thick=1, gem_r=1)
    if reel:                                  # Link-Schild unter dem Beinamen (im sicheren Bereich)
        url = 'PIXELPARTIESTCG.COM'
        um = pixel_text_mask(url)
        us = 3
        pw, ph = um.width * us + 8 * U, um.height * us + 5 * U
        px0, py0 = (W - pw) // 2, (sub_y if sub else name_y + 40) + 30
        badge_target = Image.new('RGBA', (W, H), (0, 0, 0, 0)) if (show_on or windshow_on) else mid_b       # Show: Schild als eigene Ebene (wird vom Kater geschubst)
        dr = ImageDraw.Draw(badge_target)
        dr.rectangle([px0 + U, py0, px0 + pw - U - 1, py0 + ph - 1], fill=INK)
        dr.rectangle([px0, py0 + U, px0 + pw - 1, py0 + ph - U - 1], fill=INK)
        dr.rectangle([px0 + U, py0 + U, px0 + pw - U - 1, py0 + ph - U - 1], fill=accent if ui_text else ui_accent)
        draw_text(badge_target, url, us, (W // 2, py0 + ph // 2), color=ui_text or INK, outline=None, anchor='mm')
        badge_rect = (px0, py0, pw, ph)
        badge_img = badge_target.crop((px0, py0, px0 + pw, py0 + ph))

    # Sprite-Lage: Gesichtsmitte über der Kartenmitte, Füße auf der Standlinie (im Kartenbild)
    feet_y = card_y + (args.feet if args.feet is not None else hero_cfg.get('feet', int(CARD_H * 0.52)))
    if 'anchorX' in hero_cfg:
        spr.center_x = float(hero_cfg['anchorX'])
    spr.px = choose_px(spr, hero_cfg)
    print('Sprite-Maßstab:', spr.px, 'px je Sprite-Pixel')
    sx = round(card_x + CARD_W / 2 - spr.center_x * spr.px)      # Gesichtsmitte (zwischen den Augen) genau über der Kartenmitte
    sy = feet_y - spr.foot * spr.px
    if 'eyeAt' in hero_cfg and 'faceY' in spr.meta:            # Sprite so setzen, dass sein Auge/Gesicht (faceY) bei y = eyeAt (px ab Kartenoberkante) liegt
        sy = card_y + hero_cfg['eyeAt'] - spr.meta['faceY'] * spr.px
        feet_y = sy + spr.foot * spr.px
    head_top = args.head_top if args.head_top is not None else hero_cfg.get('headTop')
    if head_top is not None:
        sy = head_top - spr.vtop * spr.px
        feet_y = sy + spr.foot * spr.px
    alt_spr = None                                                            # Zweit-Sprite (Aufstieg mitten im Video: wind.swap_sprite)
    if hero_cfg.get('altSlug'):
        alt_spr = Sprite(hero_cfg['altSlug'])
        alt_spr.px = int(hero_cfg.get('altPx', spr.px))
    shadow = pixel_ellipse(max(10, min(44, round((spr.right - spr.left) * spr.px * 0.75 / U))), 4, INK, 170)

    parts_bg = Particles(args.slug, accent, 40 if not reel else 56, (U * 3, 0, W - U * 3, H), loop)
    cards = json.loads((ROOT / 'data' / 'cards.json').read_text(encoding='utf-8'))
    card_data = next(c for c in cards if c['name'] == card_name)
    pinned = hero_cfg.get('themes')
    names = fx.themes_for(card_data, args.themes.split(',') if args.themes else pinned)
    print('Partikel:', 'eigene (hero-themes.json)' if hero_cfg.get('particles') and not args.themes else ', '.join(names))
    box = (sx + spr.vleft * spr.px, sy + spr.vtop * spr.px, sx + spr.vright * spr.px, feet_y)
    theme_fx = fx.ThemeFX(fx.specs_for(names, None if args.themes else hero_cfg.get('particles')), args.slug, box, feet_y, loop)
    stick_col = mix(WHITE, accent, 0.25)
    WIND_LOOPS = int(hero_cfg.get('showLoops', 5))                                                           # Länge der Wind-Show in Schleifen der Sprite-Animation (5 × 4,32 s = 21,6 s)
    if wind_on:
        import windfx
        lxw, lyw = (W - logo.width) // 2, 40 + oy + (args.logo_dy if args.logo_dy is not None else hero_cfg.get('logoDy', 0))
        wgeom = dict(logo_rect=(lxw, lyw, logo.width, logo.height), logo_img=logo, center=(card_x + CARD_W / 2, card_y + CARD_H * 0.47))
        if armsshow_on:
            import armsfx, copy
            AD = HERE / 'assets' / 'toras'
            pose_names = ('pose-overheat1', 'pose-overheat2', 'pose-slash', 'pose-hammer', 'pose-fight')
            PW_, PH_, CXP_, BOT_ = 100, 72, 50, 68
            pose_spr = copy.copy(spr)                                         # Posen (Überhitzung, Schwert, Hammer, Kampf) als eigenes Sheet im Raster des Sprites
            pw_ = Image.new('RGBA', (PW_ * len(pose_names), PH_), (0, 0, 0, 0))
            for i_, n_ in enumerate(pose_names):
                pim_ = Image.open(AD / (n_ + '.png')).convert('RGBA')
                a_ = np.asarray(pim_).astype(int)
                sk_ = (a_[..., 3] > 200) & (a_[..., 0] > 200) & (a_[..., 1] > 150) & (a_[..., 1] < 235) & (a_[..., 2] > 100) & (a_[..., 2] < 200) & (a_[..., 0] - a_[..., 2] > 40)
                skx_ = float(np.where(sk_)[1].mean())                          # Gesichtsmitte (Hautpixel): liegt über der des Karten-Sprites (Hautmitte 16,3 bei Mitte 14,5)
                pw_.paste(pim_, (i_ * PW_ + int(round(CXP_ + 1.8 - skx_)), BOT_ - pim_.height), pim_)
            pose_spr.sheet, pose_spr.n, pose_spr.fw, pose_spr.fh, pose_spr._cache = pw_, len(pose_names), PW_, PH_, {}
            pose_spr.center_x, pose_spr.foot = float(CXP_), BOT_
            _ac = {}
            def actor_fn(art, idx):
                key_ = (art, idx)
                if key_ not in _ac:
                    od_, ol_, sp_, pad_ = pose_spr.layers(idx % pose_spr.n, stick_col, INK)
                    im_ = Image.new('RGBA', od_.size, (0, 0, 0, 0))
                    for l_ in (od_, ol_, sp_):
                        im_.alpha_composite(l_)
                    _ac[key_] = (im_, pad_)
                im_, pad_ = _ac[key_]
                return im_, pad_, pose_spr.center_x, pose_spr.foot
            ag = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, home=(sx + spr.center_x * spr.px, sy + spr.foot * spr.px), actor_fn=actor_fn, assets_dir=str(AD))
            wind = armsfx.ArmsShow(W, H, U, float(fps), loop, ag, loop * WIND_LOOPS / float(fps))
        elif barrageshow_on:
            import barragefx
            _hb = {}
            def hero_barrage_fn(idx_):
                ck_ = idx_ % spr.n
                if ck_ not in _hb:
                    od_, ol_, sp_, pad_ = spr.layers(ck_, stick_col, INK)
                    im_ = Image.new('RGBA', od_.size, (0, 0, 0, 0))
                    for l_ in (od_, ol_, sp_):
                        im_.alpha_composite(l_)
                    _hb[ck_] = (im_, pad_)
                return _hb[ck_]
            bg_ = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                       grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'barrage'), cardback_path=str(ROOT / 'public' / 'cardback.png'), sprite_origin=(sx, sy),
                       hero_fn=hero_barrage_fn, sprite_h=spr.fh)
            wind = barragefx.BarrageShow(W, H, U, float(fps), loop, bg_, loop * WIND_LOOPS / float(fps))
        elif polshow_on:
            import polfx
            pl_ = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                       grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'victorica'), cardback_path=str(ROOT / 'public' / 'cardback.png'))
            wind = polfx.PollutionShow(W, H, U, float(fps), loop, pl_, loop * WIND_LOOPS / float(fps))
        elif projshow_on:
            import projfx
            _pc = {}
            def daiyo_fn(key_, idx_):
                ck_ = idx_ % spr.n
                if ck_ not in _pc:
                    od_, ol_, sp_, pad_ = spr.layers(ck_, stick_col, INK)
                    im_ = Image.new('RGBA', od_.size, (0, 0, 0, 0))
                    for l_ in (od_, ol_, sp_):
                        im_.alpha_composite(l_)
                    _pc[ck_] = (im_, pad_)
                return _pc[ck_]
            pg_ = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                       grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'idej'), cardback_path=str(ROOT / 'public' / 'cardback.png'), per=per,
                       actor_fn=daiyo_fn, sprite_origin=(sx, sy))
            wind = projfx.ProjShow(W, H, U, float(fps), loop, pg_, loop * WIND_LOOPS / float(fps))
        elif deepshow_on:
            import deepfx
            BSL = {'kit': 'kit-the-shark-researcher', 'codumbus': 'codumbus-the-clueless-voyager', 'kent': 'kent-the-indebted-apprentice'}
            bspr = {}
            for k_, sl_ in BSL.items():
                bspr[k_] = Sprite(sl_)
                bspr[k_].px = deepfx.DeepShow.BPX
            for k_ in deepfx.DeepShow.CREATURES:                              # Kreaturen: animierte Sprites aus data/creature-animations
                bspr[k_] = Sprite('deepsea-' + k_, base=ROOT / 'data' / 'creature-animations')
                bspr[k_].px = deepfx.DeepShow.CPX
            _bc = {}
            def beach_fn(key_, idx_):
                s_ = bspr[key_]
                ck_ = (key_, idx_ % s_.n)
                if ck_ not in _bc:
                    od_, ol_, sp_, pad_ = s_.layers(idx_ % s_.n, stick_col, INK)
                    im_ = Image.new('RGBA', od_.size, (0, 0, 0, 0))
                    for l_ in (od_, ol_, sp_):
                        im_.alpha_composite(l_)
                    _bc[ck_] = (im_, pad_)
                im_, pad_ = _bc[ck_]
                return im_, pad_, s_.center_x, s_.foot
            dg_ = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                       grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'siphem'), cardback_path=str(ROOT / 'public' / 'cardback.png'), per=per, actor_fn=beach_fn,
                       frame_ms={k_: bspr[k_].meta['frameMs'] for k_ in bspr}, frame_n={k_: bspr[k_].n for k_ in bspr})
            wind = deepfx.DeepShow(W, H, U, float(fps), loop, dg_, loop * WIND_LOOPS / float(fps))
        elif creashow_on:
            import creafx
            FSL = {'luna': 'luna-the-flame-fairy', 'tempeste': 'tempeste-the-weather-fairy', 'maya': 'maya-the-nature-fairy', 'thalia': 'thalia-the-fun-fairy', 'jenny': 'jenny-the-class-fairy'}
            fspr = {}
            for k_, sl_ in FSL.items():
                fspr[k_] = Sprite(sl_)
                fspr[k_].px = creafx.CreaShow.FPXS.get(k_, creafx.CreaShow.FPX)
            _fc = {}
            def fairy_fn(key_, idx_):
                s_ = fspr[key_]
                ck_ = (key_, idx_ % s_.n)
                if ck_ not in _fc:
                    od_, ol_, sp_, pad_ = s_.layers(idx_ % s_.n, stick_col, INK)
                    im_ = Image.new('RGBA', od_.size, (0, 0, 0, 0))
                    for l_ in (od_, ol_, sp_):
                        im_.alpha_composite(l_)
                    _fc[ck_] = (im_, pad_)
                im_, pad_ = _fc[ck_]
                return im_, pad_, s_.center_x, s_.foot
            cg_ = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                       grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'crestina'), cardback_path=str(ROOT / 'public' / 'cardback.png'), per=per, actor_fn=fairy_fn)
            wind = creafx.CreaShow(W, H, U, float(fps), loop, cg_, loop * WIND_LOOPS / float(fps))
        elif fireshow_on:
            import lunafx
            lg_ = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                       grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'luna'), cardback_path=str(ROOT / 'public' / 'cardback.png'))
            wind = lunafx.FireShow(W, H, U, float(fps), loop, lg_, loop * WIND_LOOPS / float(fps))
        elif planshow_on:
            import natasfx
            ng_ = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                       grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'natas'), cardback_path=str(ROOT / 'public' / 'cardback.png'))
            wind = natasfx.PlanShow(W, H, U, float(fps), loop, ng_, loop * WIND_LOOPS / float(fps))
        elif wallshow_on:
            import wallfx
            tharx_spr = Sprite('tharx-the-never-losing-general')
            tharx_spr.px = int(hero_cfg.get('tharxPx', spr.px))
            _tc = {}
            def tharx_fn(art, idx):
                if idx % tharx_spr.n not in _tc:
                    od_, ol_, sp_, pad_ = tharx_spr.layers(idx % tharx_spr.n, stick_col, INK)
                    im_ = Image.new('RGBA', od_.size, (0, 0, 0, 0))
                    for l_ in (od_, ol_, sp_):
                        im_.alpha_composite(l_)
                    _tc[idx % tharx_spr.n] = (im_, pad_)
                im_, pad_ = _tc[idx % tharx_spr.n]
                return im_, pad_, tharx_spr.center_x, tharx_spr.foot
            lg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'layn'), per=per, actor_fn=tharx_fn, tharx_px=tharx_spr.px, layn_px=spr.px)
            wind = wallfx.WallShow(W, H, U, float(fps), loop, lg, loop * WIND_LOOPS / float(fps))
        elif flowshow_on:
            import flowfx
            fg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'mizune'), cardback_path=str(ROOT / 'public' / 'cardback.png'))
            wind = flowfx.FlowShow(W, H, U, float(fps), loop, fg, loop * WIND_LOOPS / float(fps))
        elif journeyshow_on:
            import journeyfx
            jg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'tarleinn'))
            wind = journeyfx.JourneyShow(W, H, U, float(fps), loop, jg, loop * WIND_LOOPS / float(fps))
        elif timeshow_on:
            import timefx
            zg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'zi'), cardback_path=str(ROOT / 'public' / 'cardback.png'))
            wind = timefx.TimeShow(W, H, U, float(fps), loop, zg, loop * WIND_LOOPS / float(fps))
        elif thiefshow_on:
            import thieffx
            tg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'key'))
            wind = thieffx.ThiefShow(W, H, U, float(fps), loop, tg, loop * WIND_LOOPS / float(fps))
        elif bootshow_on:
            import nerofx
            eyes3_ = []                                                      # Augen (rosa Pixel im Kopf) je Sprite-Frame
            for i_ in range(spr.n):
                fr_ = np.asarray(spr.sheet.crop((i_ * spr.fw, 0, (i_ + 1) * spr.fw, spr.fh))).astype(int)
                ys_, xs_ = np.where((fr_[..., 3] > 200) & (fr_[..., 0] > 150) & (fr_[..., 0] - fr_[..., 1] > 30) & (np.arange(spr.fh)[:, None] < 30))
                pair = []
                for lo_, hi_, dflt in ((0, spr.fw / 2.0, (43.0, 17.5)), (spr.fw / 2.0, spr.fw, (54.0, 17.5))):
                    sel_ = (xs_ >= lo_) & (xs_ < hi_)
                    pair.append((float(xs_[sel_].mean()) + 0.5, float(ys_[sel_].mean()) + 0.5) if sel_.any() else dflt)
                eyes3_.append(pair)
            ng = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'nero'), per=per,
                      eyes_fn=lambda f_: eyes3_[(f_ % spr.n)])
            wind = nerofx.BootShow(W, H, U, float(fps), loop, ng, loop * WIND_LOOPS / float(fps))
        elif stormshow_on:
            import stormfx
            sg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, cardback_path=str(ROOT / 'public' / 'cardback.png'))
            wind = stormfx.StormShow(W, H, U, float(fps), loop, sg, loop * WIND_LOOPS / float(fps))
        elif voidshow_on:
            import voidfx
            vg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'null'))
            wind = voidfx.VoidShow(W, H, U, float(fps), loop, vg, loop * WIND_LOOPS / float(fps))
        elif ghostshow_on:
            import ghostfx
            gg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, assets_dir=str(HERE / 'assets' / 'hel'), per=per, nframes=spr.n, mid_x=float(spr.center_x), foot_y=float(spr.foot),
                      frame_fn=lambda f_: spr.sheet.crop((((f_ // per) % spr.n) * spr.fw, 0, (((f_ // per) % spr.n) + 1) * spr.fw, spr.fh)))
            wind = ghostfx.GhostShow(W, H, U, float(fps), loop, gg, loop * WIND_LOOPS / float(fps))
        elif coolshow_on:
            import coolfx, copy
            AD = HERE / 'assets' / 'thorad'
            PW_, PH_, CXP_, BOT_ = 80, 56, 40, 52
            def green_minx(im_):
                a_ = np.asarray(im_.convert('RGBA')).astype(int)
                m_ = (a_[..., 3] > 200) & (a_[..., 1] > 180) & (a_[..., 0] < 170) & (a_[..., 2] < 130)
                return float(np.where(m_)[1].min())
            gx_idle = green_minx(spr.sheet.crop((0, 0, spr.fw, spr.fh)))                  # linke Kopfhörermuschel: gemeinsamer Anker von Karten-Sprite und Pose
            pose_spr = copy.copy(spr)
            pim_ = Image.open(AD / 'pose-point.png').convert('RGBA')
            pw_ = Image.new('RGBA', (PW_, PH_), (0, 0, 0, 0))
            pw_.paste(pim_, (int(round(CXP_ + (gx_idle - spr.center_x) - green_minx(pim_))), BOT_ - pim_.height), pim_)
            pose_spr.sheet, pose_spr.n, pose_spr.fw, pose_spr.fh, pose_spr._cache = pw_, 1, PW_, PH_, {}
            pose_spr.center_x, pose_spr.foot = float(CXP_), BOT_
            _ac = {}
            def actor_fn(art, idx):
                key_ = (art, idx)
                if key_ not in _ac:
                    od_, ol_, sp_, pad_ = pose_spr.layers(0, stick_col, INK)
                    im_ = Image.new('RGBA', od_.size, (0, 0, 0, 0))
                    for l_ in (od_, ol_, sp_):
                        im_.alpha_composite(l_)
                    _ac[key_] = (im_, pad_)
                im_, pad_ = _ac[key_]
                return im_, pad_, pose_spr.center_x, pose_spr.foot
            cg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, home=(sx + spr.center_x * spr.px, sy + spr.foot * spr.px), actor_fn=actor_fn, assets_dir=str(AD))
            wind = coolfx.CoolShow(W, H, U, float(fps), loop, cg, loop * WIND_LOOPS / float(fps))
        elif webshow_on:
            import webfx
            wg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, center=(card_x + CARD_W / 2, card_y + CARD_H / 2),
                      assets_dir=str(HERE / 'assets' / 'alleria'), cardback_path=str(ROOT / 'public' / 'cardback.png'))
            wind = webfx.WebShow(W, H, U, float(fps), loop, wg, loop * WIND_LOOPS / float(fps))
        elif cosmosshow_on:
            import cosmosfx
            cg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, eye=(sx + spr.meta.get('faceX', spr.center_x) * spr.px, sy + spr.meta.get('faceY', 85) * spr.px),
                      assets_dir=str(HERE / 'assets' / 'argos'), cardback_path=str(ROOT / 'public' / 'cardback.png'),
                      glyph_path=str(ROOT / 'scripts' / 'pixel-emoji' / 'glyphen.json'))
            wind = cosmosfx.CosmosShow(W, H, U, float(fps), loop, cg, loop * WIND_LOOPS / float(fps))
        elif hopshow_on:
            import hopfx, copy
            AD = HERE / 'assets' / 'ghuanjun'
            pose_spr = copy.copy(spr)                                         # Angriffsposen (Ochse, Schlange, Tiger) als eigenes Sheet im Rahmen des Sprites
            pw_ = Image.new('RGBA', (spr.fw * 3, spr.fh), (0, 0, 0, 0))
            for i_, n_ in enumerate(('pose-ox', 'pose-snake', 'pose-tiger')):
                pim_ = Image.open(AD / (n_ + '.png')).convert('RGBA')
                pw_.paste(pim_, (i_ * spr.fw + int(round(spr.center_x - pim_.width / 2.0)), spr.bottom - pim_.height), pim_)
            pose_spr.sheet, pose_spr.n, pose_spr._cache = pw_, 3, {}
            _ac = {}
            def actor_fn(art, idx):
                key_ = (art, idx)
                if key_ not in _ac:
                    s_ = spr if art == 'idle' else pose_spr
                    od_, ol_, sp_, pad_ = s_.layers(idx % s_.n, stick_col, INK)
                    im_ = Image.new('RGBA', od_.size, (0, 0, 0, 0))
                    for l_ in (od_, ol_, sp_):
                        im_.alpha_composite(l_)
                    _ac[key_] = (im_, pad_)
                im_, pad_ = _ac[key_]
                return im_, pad_, spr.center_x, spr.foot
            hg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, home=(sx + spr.center_x * spr.px, sy + spr.foot * spr.px), actor_fn=actor_fn, assets_dir=str(AD), cardback_path=str(ROOT / 'public' / 'cardback.png'))
            wind = hopfx.HopShow(W, H, U, float(fps), loop, hg, loop * WIND_LOOPS / float(fps))
        elif rockshow_on:
            import rockfx
            rg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text, center=(sx + spr.center_x * spr.px, sy + 14 * spr.px),
                      assets_dir=str(HERE / 'assets' / 'elana'), cardback_path=str(ROOT / 'public' / 'cardback.png'))
            wind = rockfx.ConcertShow(W, H, U, float(fps), loop, rg, loop * WIND_LOOPS / float(fps))
        elif rootshow_on:
            import rootfx
            eyes2_ = []                                                      # beide Augen (rote Pixel) je Sprite-Frame
            for i_ in range(spr.n):
                fr_ = np.asarray(spr.sheet.crop((i_ * spr.fw, 0, (i_ + 1) * spr.fw, spr.fh))).astype(int)
                ys_, xs_ = np.where((fr_[..., 0] >= 170) & (fr_[..., 1] <= 140) & (fr_[..., 2] <= 140) & (fr_[..., 0] - fr_[..., 1] >= 60) & (fr_[..., 3] > 20))
                pair = []
                for lo_, hi_, dflt in ((0, spr.fw / 2.0, (12.5, 21.7)), (spr.fw / 2.0, spr.fw, (16.5, 21.7))):
                    sel_ = (xs_ >= lo_) & (xs_ < hi_)
                    pair.append((float(xs_[sel_].mean()), float(ys_[sel_].mean())) if sel_.any() else dflt)
                eyes2_.append(pair)
            rg = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      blood=bool(hero_cfg.get('blood')), grid=(sx, sy, spr.px), draw_text=draw_text, lure_from=(sx + spr.center_x * spr.px, sy + 27 * spr.px),
                      root_path=str(HERE / 'assets' / 'kyli' / 'root-of-all-evil.png'), students_dir=str(HERE / 'assets' / 'kyli' / 'students'),
                      eyes_fn=lambda t_: [(sx + (e_[0] + 0.5) * spr.px, sy + (e_[1] + 0.5) * spr.px) for e_ in eyes2_[(int(t_ * float(fps)) // per) % spr.n]])
            wind = rootfx.RootShow(W, H, U, float(fps), loop, rg, loop * WIND_LOOPS / float(fps))
        elif iceshow_on:
            import icefx
            eyes_ = []                                                       # Augenmitte (dunkel-/hellrote Pixel) je Sprite-Frame
            for i_ in range(spr.n):
                fr_ = np.asarray(spr.sheet.crop((i_ * spr.fw, 0, (i_ + 1) * spr.fw, spr.fh))).astype(int)
                ys_, xs_ = np.where((fr_[..., 0] >= 60) & (fr_[..., 1] <= 60) & (fr_[..., 2] <= 60) & (fr_[..., 0] > fr_[..., 1] + 40) & (fr_[..., 3] > 20))
                eyes_.append((float(xs_.mean()), float(ys_.mean())) if len(xs_) else (31.0, 13.0))
            ig = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                      grid=(sx, sy, spr.px), draw_text=draw_text,
                      eye_fn=lambda t_: (sx + (eyes_[(int(t_ * float(fps)) // per) % spr.n][0] + 0.5) * spr.px, sy + (eyes_[(int(t_ * float(fps)) // per) % spr.n][1] + 0.5) * spr.px))
            wind = icefx.IceShow(W, H, U, float(fps), loop, ig, loop * WIND_LOOPS / float(fps))
        elif windshow_on:
            tips = []                                                        # Fingerspitze des ausgestreckten Arms (links) je Sprite-Frame
            for i_ in range(spr.n):
                fr_ = np.asarray(spr.sheet.crop((i_ * spr.fw, 0, (i_ + 1) * spr.fw, spr.fh)))
                ys_, xs_ = np.where((fr_[..., 3] > 20) & (fr_[..., 0] < 150))
                sel = (ys_ >= 11) & (ys_ <= 19)
                tx_ = int(xs_[sel].min())
                tips.append((tx_, float(ys_[sel][xs_[sel] == tx_].mean())))
            wgeom.update(rain_sheet=spr.sheet, rain_fw=spr.fw, badge_rect=badge_rect, badge_img=badge_img,
                         hand_fn=lambda t_: (sx + (tips[(int(t_ * float(fps)) // per) % spr.n][0] + 0.5) * spr.px,
                                             sy + (tips[(int(t_ * float(fps)) // per) % spr.n][1] + 0.5) * spr.px))
            wind = windfx.WindShow(W, H, U, float(fps), loop, wgeom, loop * WIND_LOOPS / float(fps))
            if aliceshow_on:
                import alicefx
                ag = dict(logo_rect=wgeom['logo_rect'], logo_img=logo, badge_rect=badge_rect, badge_img=badge_img, plate_rect=(plate_x, plate_y, plate.width, plate.height),
                          alice_c=(sx + spr.center_x * spr.px, sy + 19 * spr.px),
                          hands=((sx + 16.5 * spr.px, sy + 18.5 * spr.px), (sx + 30.5 * spr.px, sy + 18.5 * spr.px)), grid=(sx, sy, spr.px),
                          draw_text=draw_text, ink=INK, white=WHITE, jiggles_path=str(HERE / 'assets' / 'mr-jiggles.png'),
                          sprite_eyes_fn=None)
                seyes = []                                                     # Augenpixel (210,0,0) von Alice' Sprite-Püppchen je Frame
                for i_ in range(spr.n):
                    fr_ = np.asarray(spr.sheet.crop((i_ * spr.fw, 0, (i_ + 1) * spr.fw, spr.fh))).astype(int)
                    ys_, xs_ = np.where((fr_[..., 0] > 180) & (fr_[..., 1] < 10) & (fr_[..., 2] < 10) & (fr_[..., 3] > 20))
                    seyes.append(sorted(zip(xs_.tolist(), ys_.tolist())))
                ag['sprite_eyes_fn'] = lambda t_: [(sx + (x_ + 0.5) * spr.px, sy + (y_ + 0.5) * spr.px) for (x_, y_) in seyes[(int(t_ * float(fps)) // per) % spr.n]]
                wind = alicefx.AliceShow(W, H, U, float(fps), loop, ag, loop * WIND_LOOPS / float(fps))
        else:
            wind = windfx.WindFX(W, H, U, float(fps), loop, wgeom)
    if wind_on and hasattr(wind, 'CAPTIONS'):
        import capfx
        capfx.check_captions(wind)                                           # Regel: Untertitel brauchen Tippzeit + Lesezeit
    SHOW_LOOPS = 9                                                           # Länge der Show in Schleifen der Sprite-Animation (9 × 2,24 s ≈ 20 s)
    if show_on:
        import minishow
        lx_, ly_ = (W - logo.width) // 2, 40 + oy + (args.logo_dy if args.logo_dy is not None else hero_cfg.get('logoDy', 0))
        show = minishow.MiniShow(
            minishow.CatSheet(HERE / 'assets' / 'cute-cat.png'), W, H, U, float(fps), loop * SHOW_LOOPS / float(fps),
            dict(logo_rect=(lx_, ly_, logo.width, logo.height), logo_img=logo, badge_rect=badge_rect, badge_img=badge_img,
                 plate_rect=(plate_x, plate_y, plate.width, plate.height), card_top=plate_y,
                 center=(card_x + CARD_W / 2, feet_y - 0.5 * (spr.foot - spr.vtop) * spr.px)),
            draw_text, INK, WHITE)

    # Einblenden (nur erste Schleife): Pixel-Auflösung der Ebenen, dann Blitz beim Auftauchen des Sprites
    noise = np.random.default_rng(7).random((-(-H // U), -(-W // U)))
    def dissolve(layer, p):
        if p >= 1:
            return layer
        if p <= 0:
            return None
        m = np.repeat(np.repeat((noise < p).astype(np.uint8) * 255, U, axis=0), U, axis=1)[:H, :W]
        out_l = layer.copy()
        out_l.putalpha(ImageChops.multiply(layer.split()[3], Image.fromarray(m, 'L')))
        return out_l
    T_A, T_B, T_SPR, T_FLASH = (0.15, 0.75), (0.5, 1.0), 0.75, 0.14       # Sekunden

    T_PUNCH = 0.55                                                           # Sekunden

    def punch_fx(img, f, t0=0.0):
        """Kraftvoller Start: Druckwelle (Pixelring, gedithert), kurzer Blitz und Bildschirmwackeln im Raster U, alles in der ersten halben Sekunde (ab t0)."""
        ts = f / float(fps) - t0
        if ts < 0 or ts >= T_PUNCH:
            return img
        k = 1.0 - ts / T_PUNCH                                               # 1 → 0
        cw, ch = -(-W // U), -(-H // U)
        ys, xs = np.mgrid[0:ch, 0:cw]
        cx, cy = (card_x + CARD_W / 2) / U, (card_y + CARD_H * 0.45) / U
        r = (14 + 150 * (ts / T_PUNCH) ** 0.55)                              # Radius in Zellen
        ring = np.abs(np.hypot(xs + 0.5 - cx, ys + 0.5 - cy) - r) < 2.2
        vis = ring & (k > np.tile(BAYER4, (ch // 4 + 1, cw // 4 + 1))[:ch, :cw])
        m = np.repeat(np.repeat(vis.astype(np.uint8) * 255, U, axis=0), U, axis=1)[:H, :W]
        img = img.copy()
        img.paste(Image.new('RGB', (W, H), (255, 244, 204)), (0, 0), Image.fromarray(m, 'L'))
        a = 0.42 * max(0.0, 1.0 - ts / 0.2) ** 1.5                           # Blitz: das Bild bleibt erkennbar
        if a > 0:
            img = Image.blend(img, Image.new('RGB', (W, H), WHITE), a)
        amp = int(round(3 * k ** 1.5))                                       # Wackeln in Rasterzellen, klingt ab
        if amp:
            rng = np.random.default_rng(100 + f)
            dx, dy = int(rng.integers(-amp, amp + 1)) * U, int(rng.integers(-amp, amp + 1)) * U
            out = img.copy()
            out.paste(img, (dx, dy))
            img = out
        return img

    # ── Opener „Flammenherz“: ein großes Herz mit Flammen füllt den dunklen Bildschirm, schlägt zweimal, detoniert (Druckwelle gibt das Bild frei) ──
    T_HEART = args.heart_time or hero_cfg.get('heartTime', 0.62)             # Sekunden bis zur Detonation
    T_BOOM = 0.55 if T_HEART >= 0.4 else 0.42                                # Dauer der Detonation (bei kurzer Herz-Phase auch kürzer)
    cwid, chei = -(-W // U), -(-H // U)
    YY, XX = np.mgrid[0:chei, 0:cwid]
    BAY = np.tile(BAYER4, (chei // 4 + 1, cwid // 4 + 1))[:chei, :cwid]
    hcx, hcy = (card_x + CARD_W / 2) / U, (card_y + CARD_H * 0.47) / U
    HEART_PAL = [(84, 4, 34), (176, 20, 64), (232, 66, 106), (255, 140, 172), (255, 226, 236)]
    FIRE_PAL = [(88, 31, 0), (202, 44, 41), (244, 123, 34), (246, 231, 14), (247, 245, 184)]       # Feuerpalette des Flammen-Sprites
    ember_rng = np.random.default_rng(31)
    EMBERS = [(ember_rng.uniform(-62, 62), ember_rng.uniform(25, 70), ember_rng.uniform(0, 1)) for _ in range(34)]

    def dist_to_border(mask):
        """Abstand (Zellen) jeder Zelle zum Rand von mask (ungefähr, zum nächsten Randpunkt)."""
        e = mask.copy()
        e[1:, :] &= mask[:-1, :]; e[:-1, :] &= mask[1:, :]; e[:, 1:] &= mask[:, :-1]; e[:, :-1] &= mask[:, 1:]
        d_ = mask.copy()
        d_[1:, :] |= mask[:-1, :]; d_[:-1, :] |= mask[1:, :]; d_[:, 1:] |= mask[:, :-1]; d_[:, :-1] |= mask[:, 1:]
        pts = np.argwhere(d_ & ~e)
        best = np.full(mask.shape, 1e9, dtype=np.float32)
        for py, px_ in pts[::2]:
            np.minimum(best, (YY - py) ** 2 + (XX - px_) ** 2, out=best)
        return np.sqrt(best)

    def pal_dither(pal, v):
        """Kontinuierlicher Wert v (0 … len−1) je Zelle → Palettenfarbe, zwischen zwei Stufen gedithert."""
        v = np.clip(v, 0, len(pal) - 1e-4)
        lo = np.floor(v).astype(int)
        idx = lo + ((v - lo) > BAY)
        return np.asarray(pal, dtype=np.uint8)[np.minimum(idx, len(pal) - 1)]

    def heart_cells(s, glow):
        """Herz-Maske, Farben und Hilfsfelder (x, y) bei Skalierung s."""
        S = 46.0 * s
        x = (XX + 0.5 - hcx) / S
        y = -(YY + 0.5 - hcy) / S + 0.10
        mask = (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0
        dd = dist_to_border(mask)
        light = 1.0 + 0.9 * x + 1.0 * y                                      # Licht immer von oben rechts
        v = light * 0.95 + glow * 1.6
        v = np.where(dd < 2.6, 0.0, np.where(dd < 6.0, v - 0.7, v))           # dunkle Kontur, leichte Kante nach innen
        xm = -x                                                                # gespiegelt: Glanzlicht auf dem rechten Lappen
        u_, w_ = (xm + 0.55) * 0.82 + (y - 0.72) * 0.57, -(xm + 0.55) * 0.57 + (y - 0.72) * 0.82
        shine = ((u_ / 0.30) ** 2 + (w_ / 0.075) ** 2 < 1) & mask
        v = np.where(shine, 4.0, v)
        return mask, pal_dither(HEART_PAL, v), dd

    def flame_cells(mask, t, glow, burst=0.0):
        d = dist_to_border(mask)
        ang = np.arctan2(-(YY + 0.5 - hcy), XX + 0.5 - hcx)
        g = 0.52 + 0.26 * np.sin(ang * 9 + t * 17) + 0.20 * np.sin(ang * 17 - t * 23 + 1.3) + 0.12 * np.sin(XX * 0.45 - t * 29)
        up = np.clip(0.55 + 0.65 * np.sin(ang), 0.35, 1.2)                     # nach oben länger
        L = 24.0 * up * np.clip(g, 0.12, 1.0) * (1 + 0.7 * glow + 5.0 * burst)
        vis = ~mask & (d < L)
        v = 4.6 * np.clip(1 - d / np.maximum(L, 1e-3), 0, 1) ** 0.9
        return vis, pal_dither(FIRE_PAL, v)

    def paint(img, vis, rgb, extra_mask=None):
        m = vis if extra_mask is None else vis & extra_mask
        lay = Image.fromarray(rgb).resize((cwid * U, chei * U), Image.NEAREST).crop((0, 0, W, H))
        mk = Image.fromarray(np.repeat(np.repeat(m.astype(np.uint8) * 255, U, axis=0), U, axis=1)[:H, :W], 'L')
        img.paste(lay, (0, 0), mk)

    pre_mask, pre_rgb, _ = heart_cells(1.12, 1.0)                              # Zustand beim Zerplatzen: die Stücke fliegen von hier aus
    CHUNK = 4
    chunk_rng = np.random.default_rng(77)
    CHUNKS = []
    for cy_ in range(0, chei - CHUNK, CHUNK):
        for cx_ in range(0, cwid - CHUNK, CHUNK):
            if pre_mask[cy_ + CHUNK // 2, cx_ + CHUNK // 2]:
                px_, py_ = cx_ + CHUNK / 2 - hcx, cy_ + CHUNK / 2 - hcy
                n = max(1e-3, math.hypot(px_, py_))
                sp = chunk_rng.uniform(70, 170)
                CHUNKS.append((cx_, cy_, px_ / n * sp, py_ / n * sp - 18, chunk_rng.uniform(0.3, 0.85),
                               tuple(int(c) for c in pre_rgb[cy_ + CHUNK // 2, cx_ + CHUNK // 2])))

    def opener_fx(img, f):
        ts = f / float(fps)
        if ts >= T_HEART + T_BOOM:
            return img
        dark = Image.blend(img, Image.new('RGB', (W, H), (16, 6, 20)), 0.95)
        shake_amp = 0
        if ts < T_HEART:
            out_img = dark
            pop = 0.78 + 0.22 * min(1.0, ts / (0.16 * T_HEART)) ** 0.6           # Zeiten relativ zur Herz-Phase, damit sie sich mit --heart-time mitstrecken
            beat = 0.07 * math.exp(-((ts - 0.55 * T_HEART) / (0.08 * T_HEART)) ** 2)
            glow = max(0.0, (ts - (T_HEART - 0.32 * T_HEART)) / (0.32 * T_HEART))
            s = (pop + beat + 0.10 * glow) * 0.96 + 0.0
            mask, hrgb, _ = heart_cells(s, glow)
            fvis, frgb = flame_cells(mask, ts, glow)
            paint(out_img, fvis, frgb)
            for ex, ey, ph in EMBERS:                                         # aufsteigende Funken
                yy = hcy + 12 - ((ts * (42 + 30 * ph) + ph * 90) % 90)
                xx = hcx + ex + 4 * math.sin(ts * 9 + ph * 20)
                a, b = int(xx), int(yy)
                if 0 <= a < cwid - 2 and 0 <= b < chei - 2:
                    ImageDraw.Draw(out_img).rectangle([a * U, b * U, (a + 2) * U - 1, (b + 2) * U - 1], fill=FIRE_PAL[3 if ph > 0.5 else 2])
            paint(out_img, mask, hrgb)
            shake_amp = 1 if glow > 0.45 else 0
        else:
            q = (ts - T_HEART) / T_BOOM
            r = 10 + 185 * min(q / 0.9, 1.0) ** 0.55                              # Radius der Druckwelle in Zellen
            dist = np.hypot(XX + 0.5 - hcx, YY + 0.5 - hcy)
            out_img = img.copy()
            keep_dark = np.repeat(np.repeat((dist >= r).astype(np.uint8) * 255, U, axis=0), U, axis=1)[:H, :W]
            out_img.paste(dark, (0, 0), Image.fromarray(keep_dark, 'L'))
            # Feuerball: die Flammen schwellen an und verlöschen gedithert
            if q < 0.5:
                mask = pre_mask
                fvis, frgb = flame_cells(mask, ts, 1.0, burst=min(1.0, q * 3.0) * 0.3)
                paint(out_img, fvis & (1.0 - q / 0.5 > BAY), frgb)
            # Herzstücke fliegen nach außen und verlöschen gedithert
            dr = ImageDraw.Draw(out_img)
            for cx_, cy_, vx, vy, life, col in CHUNKS:
                if q > life:
                    continue
                if (1.0 - q / life) < 0.5 * BAY[cy_ % chei, cx_ % cwid] + 0.15 and q > 0.25:
                    continue
                tt = ts - T_HEART
                a, b = int(round(cx_ + vx * tt)), int(round(cy_ + vy * tt + 45 * tt * tt))
                dr.rectangle([a * U, b * U, (a + CHUNK) * U - 1, (b + CHUNK) * U - 1], fill=(60, 4, 24))
                dr.rectangle([a * U + U, b * U + U, (a + CHUNK - 1) * U - 1, (b + CHUNK - 1) * U - 1], fill=col)
            # Ring der Druckwelle
            k = 1.0 - q
            ring = (np.abs(dist - r) < 2.2) & (k > BAY)
            paint(out_img, ring, np.full((chei, cwid, 3), (255, 244, 204), dtype=np.uint8))
            a_fl = 0.55 * max(0.0, 1.0 - (ts - T_HEART) / 0.12) ** 1.5           # Blitz
            if a_fl > 0:
                out_img = Image.blend(out_img, Image.new('RGB', (W, H), WHITE), a_fl)
            shake_amp = int(round(4 * k ** 1.5))
        if shake_amp:
            rng = np.random.default_rng(300 + f)
            dx, dy = int(rng.integers(-shake_amp, shake_amp + 1)) * U, int(rng.integers(-shake_amp, shake_amp + 1)) * U
            sh = out_img.copy()
            sh.paste(out_img, (dx, dy))
            out_img = sh
        return out_img

    if args_opener == 'storm':                                               # nur aufbauen, wenn gebraucht (die Vorberechnung der Wolke passt nicht zu jedem Sprite)
        # ── Opener „Gewitterwolke“: das erste Bild ist die vergrößerte Wolke aus dem Sprite des Helden (ohne ihn), in der es zuckt; ein Blitz schlägt ein,
        #    die Wolke zerreißt und gibt den Helden frei ──
        T_STORM = 0.70                                                           # Sekunden bis zum Einschlag
        BOLT_C = [(110, 170, 255), (255, 244, 170), (255, 255, 255)]             # Glimmen, Mitte, Kern
        bolt_rng = np.random.default_rng(5)

        def sprite_cloud(i):
            """Nur die Wolke des Sprite-Frames i: Kopf über der Wolke entfernt, der Held und Blitze in der Wolke durch das Wolkengrau ersetzt."""
            fr = np.asarray(spr.sheet.crop((i * spr.fw, 0, (i + 1) * spr.fw, spr.fh))).astype(np.int32)
            op = fr[..., 3] > 20
            sat = fr[..., :3].max(axis=2) - fr[..., :3].min(axis=2) > 20
            top = int(np.argmax(op.sum(axis=1) >= 25))                          # erste breite Zeile = Oberkante der Wolke
            out_ = np.zeros_like(fr)
            for y in range(top, spr.fh):
                gray = np.where(op[y] & ~sat[y])[0]
                for x in np.where(op[y])[0]:
                    if not sat[y, x]:
                        out_[y, x] = fr[y, x]
                        continue
                    l_ = gray[gray < x]
                    r_ = gray[gray > x]
                    if len(l_) and len(r_) and x - l_[-1] <= 14 and r_[0] - x <= 14:
                        out_[y, x, :3] = (fr[y, l_[-1], :3] + fr[y, r_[0], :3]) // 2
                        out_[y, x, 3] = fr[y, x, 3]
            hs = np.where(sat[max(0, top - 12):top + 10])                         # Grundfläche des Helden (Kopf, Hals, Spiegelung): durch ein Wolkenstück von links ersetzen
            if len(hs[0]):
                x0, x1, y1 = int(hs[1].min()) - 2, int(hs[1].max()) + 3, int(hs[0].max()) + max(0, top - 12) + 3
                sh_ = x1 - x0 + 1
                def top_of(a_, col):
                    rows = np.where(a_[top:, col, 3] > 20)[0]
                    return top + int(rows.min()) if len(rows) else top
                tl, tr = top_of(out_, x0 - 1), top_of(out_, x1)
                for x in range(x0, x1):
                    t_dst = round(tl + (tr - tl) * (x - x0 + 1) / (x1 - x0 + 1))        # Oberkante läuft ohne Knick von links nach rechts über die Lücke
                    t_src = top_of(fr, x - sh_)
                    out_[top:t_dst, x] = 0
                    for y in range(t_dst, y1):
                        out_[y, x] = fr[min(spr.fh - 1, y - t_dst + t_src), x - sh_]
            return out_.astype(np.uint8)

        CLOUDS = [sprite_cloud(i) for i in range(spr.n)]
        c_op = np.any([c[..., 3] > 20 for c in CLOUDS], axis=0)
        cy_ix, cx_ix = np.where(c_op)
        UB = (int(cx_ix.min()), int(cy_ix.min()), int(cx_ix.max()) + 1, int(cy_ix.max()) + 1)       # gemeinsamer Rahmen der Einzelwolke
        # Große Wolke = Stapel aus Kopien der Sprite-Wolke (gleiche Pixelgröße wie der Sprite, gespiegelt, gegeneinander versetzt, aus
        # verschiedenen Animationsframes; unten dunkler, oben heller) – kein Hochskalieren
        CP = spr.px
        uw, uh = UB[2] - UB[0], UB[3] - UB[1]
        if (uw + 40) * CP <= 1000:                                                # breit genug Platz: zwei Reihen nebeneinander
            LAYERS = [(18, 0, False, 0, 1.18), (0, 9, True, 11, 1.05), (40, 9, False, 23, 1.05),
                      (8, 19, False, 5, 0.9), (40, 20, True, 31, 0.9), (22, 27, True, 17, 0.78)]   # (x, y, gespiegelt, Frame-Versatz, Helligkeit)
        else:                                                                     # große Pixel: nur übereinander gestapelt, in der Breite kaum versetzt
            LAYERS = [(2, 0, False, 0, 1.18), (0, 8, True, 11, 1.05), (3, 16, False, 5, 0.9), (1, 23, True, 31, 0.78)]
        PAD = 8                                                                   # Rand um die Wolke, damit das Verschmelzen und die Kontur nicht am Bildrand abgeschnitten werden
        CW, CHH = max(l[0] for l in LAYERS) + uw + 2 * PAD, max(l[1] for l in LAYERS) + uh + 2 * PAD
        CB = (0, 0, CW, CHH)
        CL, CT = round(W / 2 - CW * CP / 2), round(hcy * U - CHH * CP / 2)                          # Wolke mittig auf Kartenmitte
        _cloud_cache = {}

        def _shift(m, dy, dx):
            o = np.zeros_like(m)
            h_, w_ = m.shape
            o[max(0, dy):h_ + min(0, dy), max(0, dx):w_ + min(0, dx)] = m[max(0, -dy):h_ + min(0, -dy), max(0, -dx):w_ + min(0, -dx)]
            return o

        def erode(m, n=1):
            for _ in range(n):
                m = m & _shift(m, 1, 0) & _shift(m, -1, 0) & _shift(m, 0, 1) & _shift(m, 0, -1)
            return m

        def dilate(m, n=1):
            for _ in range(n):
                m = m | _shift(m, 1, 0) | _shift(m, -1, 0) | _shift(m, 0, 1) | _shift(m, 0, -1)
            return m

        def storm_cloud(i, flash=0.0):
            if i not in _cloud_cache:
                big = Image.new('RGBA', (CW, CHH), (0, 0, 0, 0))
                for lx, ly, mirror, dfr, br in LAYERS:
                    arr = CLOUDS[(i + dfr) % spr.n][UB[1]:UB[3], UB[0]:UB[2]].copy()
                    arr[~erode(arr[..., 3] > 20, 2), 3] = 0                          # Kontur und dunklen Rand der Einzelwolke weg: innen soll keine Kante bleiben
                    u_ = Image.fromarray(arr, 'RGBA')
                    if mirror:
                        u_ = u_.transpose(Image.FLIP_LEFT_RIGHT)
                    big.alpha_composite(u_, (lx + PAD, ly + PAD))
                ba = np.asarray(big).copy()
                sil = erode(dilate(ba[..., 3] > 20, 5), 5)                           # Lücken zwischen den Kopien schließen → eine Silhouette
                sil = dilate(erode(sil, 2), 2)                                       # dünne Spitzen der Einzelwolken abrunden
                op0 = ba[..., 3] > 20
                ys_, xs_ = np.where(sil)
                yy_, xx_ = np.mgrid[0:CHH, 0:CW]
                for frac, rb in ((0.20, 8), (0.38, 11), (0.57, 12), (0.76, 9)):         # Wölbungen oben, damit die Silhouette wolkiger wird
                    bcx = xs_.min() + frac * (xs_.max() - xs_.min())
                    bcy = ys_.min() + rb - 4
                    sil = sil | ((xx_ - bcx) ** 2 + (yy_ - bcy) ** 2 <= rb * rb)
                fill = sil & ~op0
                solid = ba[..., :3].astype(np.float32)
                below = np.roll(solid, -10, axis=0)                                  # neue Randzellen übernehmen die Textur von 10 Zeilen darunter
                ok = np.roll(op0, -10, axis=0)
                solid[fill & ok] = below[fill & ok]
                solid[fill & ~ok] = solid[op0].mean(axis=0)                          # Rest mit mittlerem Wolkengrau füllen
                pad_ = np.pad(solid, ((2, 2), (2, 2), (0, 0)), mode='edge')
                mean5 = sum(pad_[dy:dy + CHH, dx:dx + CW] for dy in range(5) for dx in range(5)) / 25.0
                dent = solid.mean(axis=2) < mean5.mean(axis=2) - 14                  # dunkle Reste der Einzelkonturen im Inneren glätten
                ba[..., :3] = np.where(dent[..., None], mean5, solid).astype(np.uint8)
                ba[sil, 3] = 255
                grad = np.linspace(1.18, 0.8, CHH)[:, None, None]                    # oben heller, unten dunkler (Licht von oben rechts)
                ba[..., :3] = np.clip(ba[..., :3].astype(np.float32) * grad, 0, 255).astype(np.uint8)
                inner = erode(sil, 1)
                deep = erode(sil, 3)
                ba[inner & ~deep, :3] = (ba[inner & ~deep, :3] * 0.8).astype(np.uint8)  # weicher dunkler Rand wie beim Sprite
                ba[sil & ~inner, :3] = (8, 8, 12)                                     # eine Kontur um die ganze Wolke
                ba[~sil, 3] = 0
                _cloud_cache[i] = Image.fromarray(ba, 'RGBA').resize((CW * CP, CHH * CP), Image.NEAREST)
            im = _cloud_cache[i]
            if flash:                                                             # Wetterleuchten: Wolke leuchtet bläulich-weiß auf
                lit = Image.blend(im.convert('RGB'), Image.new('RGB', im.size, (205, 222, 255)), 0.5 * flash)
                lit.putalpha(im.split()[3])
                return lit
            return im

        def cloud_mask_cells(i):
            a_ = Image.new('L', (W, H), 0)
            a_.paste(storm_cloud(i).split()[3], (CL, CT))
            m_ = np.asarray(a_)[U // 2::U, U // 2::U][:chei, :cwid] > 128
            return np.pad(m_, ((0, chei - m_.shape[0]), (0, cwid - m_.shape[1])))

        def storm_bolt(seed, x0, y0, y1, fork=True):
            """Gezackter Blitz als Zellenmaske (Kern, Mitte, Glimmen)."""
            rng = np.random.default_rng(seed)
            core = np.zeros((chei, cwid), dtype=bool)
            def line(a, b, c, d_):
                n_ = int(max(abs(c - a), abs(d_ - b))) + 1
                for k in range(n_ + 1):
                    xx, yy = int(round(a + (c - a) * k / n_)), int(round(b + (d_ - b) * k / n_))
                    if 1 <= xx < cwid - 2 and 1 <= yy < chei - 2:
                        core[yy, xx:xx + 2] = True
            x, y = x0, y0
            pts = [(x, y)]
            while y < y1:
                y += rng.uniform(5, 9)
                x += rng.uniform(-7, 7) + (x0 - x) * 0.15
                pts.append((x, min(y, y1)))
            for (a, b), (c, d_) in zip(pts[:-1], pts[1:]):
                line(a, b, c, d_)
            if fork and len(pts) > 3:
                for k in rng.choice(np.arange(1, len(pts) - 1), size=min(3, len(pts) - 2), replace=False):
                    fx_, fy_ = pts[k]
                    dirx = rng.choice([-1, 1])
                    for _ in range(3):
                        nx_, ny_ = fx_ + dirx * rng.uniform(4, 8), fy_ + rng.uniform(4, 8)
                        line(fx_, fy_, nx_, ny_)
                        fx_, fy_ = nx_, ny_
            mid = core.copy()
            for dy_, dx_ in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                mid |= np.roll(np.roll(core, dy_, 0), dx_, 1)
            glow = mid.copy()
            for _ in range(2):
                g2 = glow.copy()
                for dy_, dx_ in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    g2 |= np.roll(np.roll(glow, dy_, 0), dx_, 1)
                glow = g2
            return core, mid, glow

        BOLT_X, BOLT_Y0 = hcx + 3, (CT + (CB[3] - CB[1]) * CP * 0.75) / U                # Einschlag aus dem unteren Teil der Wolke …
        BOLT_Y1 = max((feet_y + 4 * U) / U, BOLT_Y0 + 45)                              # … bis zu den Füßen des Helden
        BOLT = storm_bolt(11, BOLT_X, BOLT_Y0, BOLT_Y1)
        LEAD = storm_bolt(12, BOLT_X + 1, BOLT_Y0, BOLT_Y1, fork=False)

        def paint_bolt(img, bolt, glow_on=True, dither=None):
            core, mid, glow = bolt
            rgb = np.zeros((chei, cwid, 3), dtype=np.uint8)
            vis = np.zeros((chei, cwid), dtype=bool)
            if glow_on:
                g = glow & ~mid & (BAY < 0.55)
                rgb[g] = BOLT_C[0]; vis |= g
            rgb[mid] = BOLT_C[1]; vis |= mid
            rgb[core] = BOLT_C[2]; vis |= core
            if dither is not None:
                vis &= dither
            paint(img, vis, rgb)

        def put_cloud(img, i, flash=0.0):
            rgba = img.convert('RGBA')
            rgba.alpha_composite(storm_cloud(i, flash), (CL, CT))
            return rgba.convert('RGB')

        STORM_CHUNKS = []
        schunk_rng = np.random.default_rng(78)
        cl_full = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        cl_full.alpha_composite(storm_cloud(0), (CL, CT))
        cl_arr = np.asarray(cl_full)
        for cy_ in range(0, chei - CHUNK, CHUNK):
            for cx_ in range(0, cwid - CHUNK, CHUNK):
                yc, xc = (cy_ + CHUNK // 2) * U + U // 2, (cx_ + CHUNK // 2) * U + U // 2
                if cl_arr[yc, xc, 3] > 128:
                    px_, py_ = cx_ + CHUNK / 2 - hcx, cy_ + CHUNK / 2 - hcy
                    n = max(1e-3, math.hypot(px_, py_))
                    sp = schunk_rng.uniform(45, 120)
                    STORM_CHUNKS.append((cx_, cy_, px_ / n * sp, py_ / n * sp - 10, schunk_rng.uniform(0.3, 0.85), tuple(int(c) for c in cl_arr[yc, xc, :3])))

        def storm_fx(img, f):
            ts = f / float(fps)
            if ts >= T_STORM + T_BOOM:
                return img
            dark = Image.blend(img, Image.new('RGB', (W, H), (6, 8, 22)), 0.985)
            shake_amp = 0
            idx = (f // per) % spr.n
            if ts < T_STORM:
                fl = 0.0
                for t0_ in (0.20, 0.43):                                           # Wetterleuchten in der Wolke
                    if 0 <= ts - t0_ < 0.07:
                        fl = 1.0
                if T_STORM - 0.09 <= ts < T_STORM:
                    fl = 0.8
                out_img = put_cloud(dark, idx, fl)
                if fl:                                                            # Äderchen im Inneren der Wolke
                    vein = storm_bolt(40 + int(ts * 30), hcx + bolt_rng.uniform(-25, 25), hcy - 6, hcy + 8, fork=False)
                    paint_bolt(out_img, vein, glow_on=False, dither=cloud_mask_cells(idx))
                if T_STORM - 0.07 <= ts < T_STORM:                               # Vorentladung: dünner Leitblitz
                    paint_bolt(out_img, LEAD, glow_on=False)
                shake_amp = 1 if ts >= T_STORM - 0.07 else 0
            else:
                q = (ts - T_STORM) / T_BOOM
                r = 10 + 185 * min(q / 0.9, 1.0) ** 0.55
                dist = np.hypot(XX + 0.5 - hcx, YY + 0.5 - hcy)
                out_img = img.copy()
                keep_dark = np.repeat(np.repeat((dist >= r).astype(np.uint8) * 255, U, axis=0), U, axis=1)[:H, :W]
                out_img.paste(dark, (0, 0), Image.fromarray(keep_dark, 'L'))
                dr = ImageDraw.Draw(out_img)
                tt = ts - T_STORM
                for cx_, cy_, vx, vy, life, col in STORM_CHUNKS:                  # Wolkenstücke fliegen auseinander
                    if q > life or ((1.0 - q / life) < 0.5 * BAY[cy_ % chei, cx_ % cwid] + 0.15 and q > 0.25):
                        continue
                    a, b = int(round(cx_ + vx * tt)), int(round(cy_ + vy * tt + 20 * tt * tt))
                    dr.rectangle([a * U, b * U, (a + CHUNK) * U - 1, (b + CHUNK) * U - 1], fill=col)
                if q < 0.4:                                                       # der Blitz bleibt kurz stehen und verlöscht gedithert
                    paint_bolt(out_img, BOLT, dither=(1.0 - q / 0.4) > BAY)
                k = 1.0 - q
                ring = (np.abs(dist - r) < 2.2) & (k > BAY)
                paint(out_img, ring, np.full((chei, cwid, 3), (235, 244, 255), dtype=np.uint8))
                a_fl = 0.85 * max(0.0, 1.0 - tt / 0.13) ** 1.5                    # grelles Blitzlicht …
                if 0.20 <= tt < 0.27:
                    a_fl = max(a_fl, 0.35)                                        # … und ein zweites Nachzucken
                if a_fl > 0:
                    out_img = Image.blend(out_img, Image.new('RGB', (W, H), (240, 246, 255)), a_fl)
                shake_amp = int(round(4 * k ** 1.5))
            if shake_amp:
                rng = np.random.default_rng(500 + f)
                dx, dy = int(rng.integers(-shake_amp, shake_amp + 1)) * U, int(rng.integers(-shake_amp, shake_amp + 1)) * U
                sh = out_img.copy()
                sh.paste(out_img, (dx, dy))
                out_img = sh
            return out_img

    # ── Horror-Look und Opener „Silhouetten“ ──
    SIL_SLUGS = ['reiza-the-chief-tormentor', 'bomb-berserker-bartas', 'alleria-the-queen-of-spiders', 'bakhm-the-desert-digger', 'nao-the-barrier-priestess',
                 'andras-the-human-weapon', 'bubbles-the-bouncy-bunny', 'cool-rescuer-monia', 'cute-princess-mary', 'orthos-the-loyal-guard-dog',
                 'zsos-ssar-the-serpent-warlord', 'sol-rym-the-thunder-djinn', 'argos-the-eye-of-the-cosmos', 'beato-the-butterfly-witch',
                 'calamitusk-the-chaorc-war-chief', 'elana-the-rocky-rebel', 'kit-the-shark-researcher', 'chaos-diamond-the-cracked-keeper',
                 'victorica-the-eternal-empress', 'siphem-the-deepsea-demon', 'null-the-mage-slayer', 'arthor-the-king-of-blackport', 'maya-the-nature-fairy',
                 'baaliel-the-demon-general', 'stellan-the-calm-cat', 'archibald-the-archmage', 'hel-the-bound-specter', 'thorad-strength-of-coolness',
                 'luna-pele-the-flame-dancer', 'damus-the-prophet-of-apocalypse', 'mao-the-vengeful-guardian', 'xiong-the-bamboo-guardian',
                 'klaus-the-cult-leader', 'taio-the-sun-fencer', 'vacarn-the-dark-goblin-necromancer']          # Silhouetten des Openers (Reihenfolge = Abfolge)
    T_WIND = 0.0                                                             # Sekunde des Sturmstoßes im Wind-Opener (Musikschlag)
    T_SHIFT = args.shift_time or hero_cfg.get('shiftTime', 1.6)              # Sekunden Silhouetten-Sequenz, dann zeigt sich der Held (z. B. 4,0 = ein ganzer Musikaufbau)
    n_sil = int(np.clip(round(T_SHIFT * 5.5), 6, len(SIL_SLUGS) + 1))        # Anzahl Silhouetten inklusive der eigenen als letzte
    _raw = [0.4 * (0.07 / 0.4) ** (i / (n_sil - 1)) for i in range(n_sil)]    # erst langsam (0,4 s), dann immer schneller (0,07 s), zusammen genau T_SHIFT
    SHIFT_DUR = [d * T_SHIFT / sum(_raw) for d in _raw]

    def band_glitch(img, rng, n, amp):
        """Bildstörung: waagerechte Bänder seitlich versetzen (Versatz in Rasterzellen)."""
        a = np.asarray(img).copy()
        for _ in range(n):
            y0 = int(rng.integers(0, H - 40))
            h_ = int(rng.integers(2, 9)) * U
            dx = int(rng.integers(-amp, amp + 1)) * U
            a[y0:y0 + h_] = np.roll(a[y0:y0 + h_], dx, axis=1)
        return Image.fromarray(a, 'RGB')

    yy_h, xx_h = np.mgrid[0:H, 0:W]
    rr_h = np.hypot((xx_h - W / 2) / (W * 0.62), (yy_h - H * 0.5) / (H * 0.55))
    VIG = (1 - 0.7 * np.clip((rr_h - 0.55) / 0.75, 0, 1) ** 1.4).astype(np.float32)[..., None]

    def horror_post(img, f):
        """Entsättigen, Vignette, Lichtflackern (zweimal je Schleife) und kurze Bildstörungen mit Farbversatz."""
        a = np.asarray(img).astype(np.float32)
        gray = a.mean(axis=2, keepdims=True)
        a = (gray + (a - gray) * 0.72) * VIG
        fm = f % loop
        for c0, n, v in ((0.17, 2, 0.45), (0.215, 1, 0.7), (0.70, 2, 0.5), (0.735, 1, 0.75)):
            if 0 <= fm - int(c0 * loop) < n:
                a = a * v
        out_ = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGB')
        for c0, n in ((0.46, 3), (0.90, 2)):
            if 0 <= fm - int(c0 * loop) < n:
                out_ = band_glitch(out_, np.random.default_rng(900 + f), 4, 4)
                arr = np.asarray(out_).copy()
                arr[..., 0] = np.roll(arr[..., 0], U, axis=1)
                arr[..., 2] = np.roll(arr[..., 2], -U, axis=1)
                out_ = Image.fromarray(arr, 'RGB')
        return out_

    SIL_PX_GLITCH = {'bakhm-the-desert-digger': 12, 'cute-princess-mary': 12, 'andras-the-human-weapon': 12}

    # Shapeshift-Glitches: immer wieder wechselt der Held für Sekundenbruchteile in einen anderen (Config shiftGlitch: [[Anteil der Schleife, [Helden]], …])
    GLITCH_EVENTS = []
    if hero_cfg.get('shiftGlitch'):
        GL_N = 7                                                              # Videobilder je Glitch
        GL_PATTERN = [0, None, 0, 1, 1, None, 0]                              # Index in der Heldenliste, None = der Held selbst (gestört)
        GL_SPR = {}
        for frac, slugs in hero_cfg['shiftGlitch']:
            for sl in slugs:
                if sl not in GL_SPR:
                    o = Sprite(sl)
                    o_m = np.asarray(o.sheet.crop((0, 0, o.fw, o.fh)))[..., 3] > 20
                    o_cols = np.where(o_m.any(axis=0))[0]
                    o_rows = np.where(o_m.any(axis=1))[0]
                    o.px = SIL_PX_GLITCH.get(sl, 14)
                    while ((o_cols.max() - o_cols.min() + 1) * o.px > 1040 or (o_rows.max() - o_rows.min() + 1) * o.px > 980) and o.px > 6:
                        o.px -= 1
                    GL_SPR[sl] = o
            GLITCH_EVENTS.append((int(frac * loop), slugs))

    def glitch_state(f):
        """(Sprite des anderen Helden oder None, Störung aktiv?) für das Videobild f."""
        fm = f % loop
        for start, slugs in GLITCH_EVENTS:
            j = fm - start
            if 0 <= j < GL_N:
                who = GL_PATTERN[j]
                return (GL_SPR[slugs[who % len(slugs)]] if who is not None else None), True
        return None, False

    if args_opener == 'shift':
        SIL_PX = {'bakhm-the-desert-digger': 12, 'cute-princess-mary': 12}           # sonst 14 wie in den Reels, höchstens so breit, dass es ins Bild passt

        def dilate(m, n=1):
            for _ in range(n):
                o_ = m.copy()
                o_[1:, :] |= m[:-1, :]; o_[:-1, :] |= m[1:, :]; o_[:, 1:] |= m[:, :-1]; o_[:, :-1] |= m[:, 1:]
                m = o_
            return m

        def silhouette(slug, k, px_fix=None, hot=False):
            """Schwarze Silhouette mit blutrotem Rand auf Standlinie und Mitte des Helden (als RGBA über das ganze Bild); hot = Rand heller (erstes Bild nach dem Wechsel)."""
            o = spr if slug == args.slug else Sprite(slug)
            m = np.asarray(o.sheet.crop((k * o.fw, 0, (k + 1) * o.fw, o.fh)))[..., 3] > 20
            cols = np.where(m.any(axis=0))[0]
            px_o = px_fix or SIL_PX.get(slug, 14)
            rws = np.where(m.any(axis=1))[0]
            while ((cols.max() - cols.min() + 1) * px_o > 1040 or (rws.max() - rws.min() + 1) * px_o > 980) and px_o > 6:
                px_o -= 1
            ring = dilate(m, 1) & ~m
            body = np.zeros(m.shape + (4,), dtype=np.uint8)
            body[m] = (46, 8, 14, 255) if hot else (6, 2, 8, 255)
            body[ring] = (255, 110, 110, 255) if hot else (176, 16, 34, 255)
            big = Image.fromarray(body, 'RGBA').resize((o.fw * px_o, o.fh * px_o), Image.NEAREST)
            lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            lay.paste(big, (round(card_x + CARD_W / 2 - o.center_x * px_o), feet_y - o.foot * px_o), big)
            return lay

        SILS = [(silhouette(sl, 0), silhouette(sl, 0, hot=True)) for sl in SIL_SLUGS[:n_sil - 1]] + [(silhouette(args.slug, 0, spr.px), silhouette(args.slug, 0, spr.px, hot=True))]
        SHIFT_T0 = np.concatenate([[0.0], np.cumsum(SHIFT_DUR)[:-1]])

        def shift_fx(img, f):
            ts = f / float(fps)
            if ts >= T_SHIFT + 0.3:
                return img
            rng = np.random.default_rng(700 + f)
            dark = Image.blend(img, Image.new('RGB', (W, H), (4, 2, 7)), 0.97)
            if ts < T_SHIFT:
                out_ = dark.convert('RGBA')
                idx = int(np.searchsorted(SHIFT_T0, ts, side='right')) - 1
                lay = SILS[idx][1 if ts - SHIFT_T0[idx] < 1.5 / fps else 0]            # im ersten Bild nach dem Wechsel leuchtet der Rand auf
                out_.paste(lay, (int(rng.integers(-1, 2)) * U, 0), lay)
                return band_glitch(out_.convert('RGB'), rng, 1 + idx // 3 + int(rng.integers(0, 2)), 2 + idx // 4)
            q = (ts - T_SHIFT) / 0.3
            keep = np.repeat(np.repeat(((1 - q * 1.5) > BAY).astype(np.uint8) * 255, U, axis=0), U, axis=1)[:H, :W]
            out_ = img.copy()
            out_.paste(dark, (0, 0), Image.fromarray(keep, 'L'))
            out_ = band_glitch(out_, rng, 5, max(1, int(6 * (1 - q))))
            a_fl = 0.6 * max(0.0, 1.0 - (ts - T_SHIFT) / 0.12) ** 1.5
            if a_fl > 0:
                out_ = Image.blend(out_, Image.new('RGB', (W, H), (255, 226, 226)), a_fl)
            return out_


    def render(f, intro, punch=False, opener=False):
        ts = f / float(fps)
        canvas = bg.frame(f / loop)
        layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        parts_bg.draw(layer, f)
        canvas.alpha_composite(layer)
        if show_on:
            show.draw_behind(canvas, f / float(fps))                       # Katzen hinter dem Rahmen
        if wind_on:
            wind.draw_behind(canvas, f)                                    # Tornado und Rückseite der wirbelnden Teile
        for lay, (t0, t1) in ((mid_a, T_A),) if name_front else ((mid_a, T_A), (mid_b, T_B)):
            l2 = dissolve(lay, (ts - t0) / (t1 - t0) if intro else 1.0)
            if l2 is not None:
                if windshow_on and lay is mid_a and wind.plate_dx(f):         # Böe rüttelt die Karte
                    canvas.paste(l2, (wind.plate_dx(f), 0), l2)
                else:
                    canvas.alpha_composite(l2)
        if show_on:
            show.draw_logo(canvas, f / float(fps))
            show.draw_badge(canvas, f / float(fps))
        if wind_on:
            wind.draw_logo(canvas, f)
            if windshow_on:
                wind.draw_badge(canvas, f)
            if windshow_on and hasattr(wind, 'draw_mid'):
                wind.draw_mid(canvas, f)                                    # z. B. Gegner HINTER der Heldin
        # Themen-Partikel und Funkeln der Edelsteine: nur HINTER dem Sprite, damit nie etwas über dem Kopf liegt
        layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        theme_fx.draw(layer, f)
        dd = ImageDraw.Draw(layer)
        for k, (gx, gy) in enumerate(gems):
            ph = (f / loop + k / len(gems)) % 1.0
            if ph < 0.25:
                n = [1, 2, 3, 2][int(ph / 0.0625)]
                dd.rectangle([gx - n * U, gy - U // 2, gx + n * U, gy + U // 2], fill=WHITE + (255,))
                dd.rectangle([gx - U // 2, gy - n * U, gx + U // 2, gy + n * U], fill=WHITE + (255,))
        canvas.alpha_composite(layer)
        if intro and ts < T_SPR:
            if name_front:
                l2 = dissolve(mid_b, (ts - T_B[0]) / (T_B[1] - T_B[0]))
                if l2 is not None:
                    canvas.alpha_composite(l2)
            if logo_front:
                l2 = dissolve(logo_layer, (ts - T_A[0]) / (T_A[1] - T_A[0]))
                if l2 is not None:
                    canvas.alpha_composite(l2)
            return canvas.convert('RGB')
        gl_spr, gl_on = glitch_state(f) if GLITCH_EVENTS else (None, False)
        if gl_spr is None and alt_spr is not None and windshow_on and hasattr(wind, 'swap_sprite') and wind.swap_sprite(f):
            gl_spr = alt_spr
        if gl_spr is not None:                                                # Shapeshift: kurz ist er ein anderer Held (gleiche Standlinie und Mitte)
            o_dark, o_light, sp, pad_px = gl_spr.layers(f // per, stick_col, INK)
            sx_d, sy_d = round(card_x + CARD_W / 2 - gl_spr.center_x * gl_spr.px), feet_y - gl_spr.foot * gl_spr.px
        else:
            o_dark, o_light, sp, pad_px = spr.layers(f // per, stick_col, INK)
            sx_d, sy_d = sx + (wind.sprite_dx(f) if windshow_on else 0), sy
        hide_spr = windshow_on and hasattr(wind, 'hide_sprite') and wind.hide_sprite(f)          # z. B. Ghuanjun springt durchs Bild
        if not hero_cfg.get('noShadow') and not hide_spr:
            canvas.alpha_composite(shadow, (card_x + CARD_W // 2 - shadow.width // 2, feet_y - U + hero_cfg.get('shadowDy', 0)))      # shadowDy: Schatten tiefer setzen (schwebende Sprites)
        flash = intro and ts < T_SPR + T_FLASH
        for im in () if hide_spr else (o_dark, o_light, sp):
            if flash:                          # beim Auftauchen als weiße Silhouette
                white = Image.new('RGBA', im.size, WHITE + (255,))
                white.putalpha(im.split()[3])
                im = white
            canvas.alpha_composite(im, (sx_d - pad_px, sy_d - pad_px))
        if name_front:
            l2 = dissolve(mid_b, (ts - T_B[0]) / (T_B[1] - T_B[0]) if intro else 1.0)
            if l2 is not None:
                canvas.alpha_composite(l2)
        if logo_front:
            l2 = dissolve(logo_layer, (ts - T_A[0]) / (T_A[1] - T_A[0]) if intro else 1.0)
            if l2 is not None:
                canvas.alpha_composite(l2)
        if show_on:
            show.draw_front(canvas, f / float(fps))
        if wind_on:
            wind.draw_front(canvas, f)
        out_img = canvas.convert('RGB')
        if windshow_on and hasattr(wind, 'post_fx'):
            out_img = wind.post_fx(out_img, f)                                  # z. B. rote Spannungs-Vignette
        if windshow_on:
            for tb in wind.SHOCKS:                                           # Druckwellen: Beschwörung und Sprengung
                out_img = punch_fx(out_img, f, tb)
        if show_on:
            for tb in show.SHOCKS:                                           # Druckwellen bei den drei Sprengungen (Wand, „ATTACK!“, Herz)
                out_img = punch_fx(out_img, f, tb)
        if horror_on:
            out_img = horror_post(out_img, f)
        if GLITCH_EVENTS and gl_on:                                           # Bildstörung und Farbversatz während des Wechsels
            out_img = band_glitch(out_img, np.random.default_rng(1300 + f), 5, 4)
            arr = np.asarray(out_img).copy()
            arr[..., 0] = np.roll(arr[..., 0], U, axis=1)
            arr[..., 2] = np.roll(arr[..., 2], -U, axis=1)
            out_img = Image.fromarray(arr, 'RGB')
        if opener:
            res = {'storm': lambda *a: storm_fx(*a), 'shift': lambda *a: shift_fx(*a), 'wind': lambda im, ff: wind.opener_fx(im, ff, T_WIND)}.get(args_opener, lambda *a: opener_fx(*a))(out_img, f)
            return wind.closer_fx(res, f) if windshow_on else res
        if windshow_on:
            return wind.closer_fx(out_img, f)
        return punch_fx(out_img, f) if punch else out_img

    if args.cover_only is not None:
        if (show_on or windshow_on) and os.environ.get('SHOW_SECONDS'):                       # Show-Vorschau: Zeitpunkte in Sekunden, kommagetrennt (Umgebungsvariable SHOW_SECONDS)
            for sec in os.environ['SHOW_SECONDS'].split(','):
                prev = OUT / f'preview-{args.slug}-{tag}-{sec}s.png'
                render(int(float(sec) * float(fps)), False, False, opener_on).save(prev)
                print('Vorschau', prev)
            return
        prev = OUT / f'preview-{args.slug}-{tag}.png'
        render(args.cover_only % loop, False).save(prev)
        print('Vorschau', prev)
        return
    for f in range(loop):
        render(f, False).save(fdir / f'f{f:03d}.png')
    first_loops = SHOW_LOOPS if show_on else WIND_LOOPS if windshow_on else 1                                # Länge des gesonderten ersten Segments in Schleifen (Vielfaches, damit der Übergang nahtlos bleibt)
    if opener_on and args_opener == 'shift':
        first_loops = max(1, -(-int((T_SHIFT + 0.3) * float(fps)) // loop))
    if first_on:
        for f in range(loop * first_loops):
            render(f, intro_on, punch_on, opener_on).save(fdir / f'i{f:03d}.png')
    cover = Image.open(fdir / ('i%03d.png' % int((17.4 if show_on else 17.3 if iceshow_on else 14.6 if rootshow_on else 15.0 if rockshow_on else 11.0 if hopshow_on else 14.6 if webshow_on else 16.2 if armsshow_on else 16.6 if coolshow_on else 18.5 if ghostshow_on else 17.0 if voidshow_on else 8.6 if stormshow_on else 2.3 if bootshow_on else 2.3 if thiefshow_on else 2.3 if timeshow_on else 1.25 if journeyshow_on else 2.3 if flowshow_on else 2.3 if wallshow_on else 2.3 if planshow_on else 2.3 if fireshow_on else 2.3 if creashow_on else 2.3 if deepshow_on else 2.3 if projshow_on else 2.3 if polshow_on else 3.6 if barrageshow_on else 17.6 if cosmosshow_on else 16.8) * float(fps)))) if (show_on or windshow_on) else Image.open(fdir / ('f%03d.png' % (min(loop - 1, per * 3))) if reel else fdir / 'f000.png')
    cover_path = out / ('reel-cover.png' if reel else 'post.png')
    cover.save(cover_path)
    print('Standbild', cover_path)

    if args.no_video:
        return
    music = music_path(card_name, args.music or hero_cfg.get('music'))
    loop_s = loop / float(fps)
    if show_on or windshow_on:
        duration = loop * first_loops / float(fps) - 0.001
    loops = max(1, math.ceil(duration / loop_s))
    dur = loop_s * loops
    cmd = ['ffmpeg', '-y', '-loglevel', 'error']
    if first_on and loops >= first_loops + 1:
        cmd += ['-framerate', str(fps), '-i', str(fdir / 'i%03d.png'),
                '-framerate', str(fps), '-stream_loop', str(loops - first_loops - 1), '-i', str(fdir / 'f%03d.png')]
        vfilter = ['-filter_complex', '[0:v][1:v]concat=n=2:v=1:a=0[v]', '-map', '[v]']
        n_in = 2
    else:
        first = 'i%03d.png' if first_on else 'f%03d.png'
        cmd += ['-framerate', str(fps), '-stream_loop', str(loops - 1), '-i', str(fdir / first)] if not first_on else \
               ['-framerate', str(fps), '-i', str(fdir / first)]
        vfilter, n_in = [], 1
    if music:
        m_start = args.music_start if args.music_start is not None else hero_cfg.get('musicStart')
        if m_start is None:
            m_start = pick_music_start(music, dur)
            print(f'Musik: energiereichstes Fenster ab {m_start:.1f} s')
        if (punch_on or opener_on or show_on) and args.music_start is None:
            m_start = snap_to_onset(music, m_start)
            if show_on:
                m_start = max(0.0, m_start - show.BURST_T)                     # der Schlag fällt auf die erste Sprengung
            if opener_on:                                               # der Schlag soll auf die Detonation fallen, nicht auf Sekunde 0
                t_hit = T_STORM if args_opener == 'storm' else T_SHIFT if args_opener == 'shift' else T_WIND if args_opener == 'wind' else T_HEART
                m_start = max(0.0, m_start - t_hit)
                if hero_cfg.get('musicHit') is not None:                # ausdrücklich gewählter Bruch/Einsatz im Stück (Sekunden): der Opener endet genau dort
                    m_start = max(0.0, float(hero_cfg['musicHit']) - t_hit)
            print(f'Musik: Start auf den Schlag bei {m_start:.2f} s' + (f' (Schlag bei Einschlag/Detonation, t = {t_hit} s)' if opener_on else ''))
        sfx_src = show if show_on else wind if windshow_on else None
        sfx = sfx_src.sfx_events() if (sfx_src is not None and not args.no_sfx) else []
        if sfx and hasattr(sfx_src, 'CAPTIONS'):                          # Textboxen erscheinen mit einem leisen Ton
            sfx = sorted(list(sfx) + [(c[0], 'ui_prompt_open', -18) for c in sfx_src.CAPTIONS])
        if sfx:                                                         # Musik + Soundeffekte vorab zu einer Tonspur mischen
            audio_file = mix_audio(music, m_start, dur, sfx, out / 'audio.m4a')
            print(f'Soundeffekte: {len(sfx)} Einsätze aus public/sounds')
            cmd += ['-i', str(audio_file)]
            amap = ['-map', f'{n_in}:a', '-c:a', 'copy']
        else:
            cmd += ['-ss', str(m_start), '-i', str(music)]
            fade_in = '' if (punch_on or opener_on or show_on) else 'afade=t=in:st=0:d=0.4,'
            amap = ['-map', f'{n_in}:a', '-af', f'{fade_in}afade=t=out:st={dur - 1.2:.2f}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k']
        if not vfilter:
            vfilter = ['-map', '0:v']
    else:
        amap = []
        if not vfilter:
            vfilter = ['-map', '0:v']
    mp4 = out / ('reel.mp4' if reel else 'post.mp4')
    cmd += vfilter + amap + ['-t', f'{dur:.3f}', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p',
                             '-tune', 'animation', '-maxrate', '10M', '-bufsize', '20M', '-movflags', '+faststart', str(mp4)]
    subprocess.run(cmd, check=True)
    print('Video', mp4, f'{dur:.1f}s', 'mit Musik' if music else 'ohne Musik')
    if args.clean:
        import shutil
        shutil.rmtree(fdir, ignore_errors=True)


if __name__ == '__main__':
    main()
