# -*- coding: utf-8 -*-
"""Gemeinsamer Baustein der Area-Backskripte (skulltop_castle.py, gloomy_village.py …): PixelLab-Vorlagen in Palettenfarben umsetzen.

`Mischer(farben, w)` waehlt je Bildfarbe das beste Paar aus `farben` (alle aus data/palette.json) in den Anteilen 0/25/50 % und rastert es mit 4x4-Bayer
(Mischung in linearem Licht, Vergleich in Lab). `w` ist die Strafe fuer kontrastreiche Paare: hoch = ruhige Flaechen, niedrig = treue Farben.
Die Farbliste je Szene von Hand waehlen: automatisch die naechsten Farben zu nehmen laesst entsaettigte Gruentoene in Grau und Tuerkis zerfallen.
`speichern` schreibt deckend/leer und prueft jede Farbe gegen die Palette.
"""
import json, os
import numpy as np
from PIL import Image

WURZEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
PALETTE = {c['hex'].lower() for c in json.load(open(os.path.join(WURZEL, 'data', 'palette.json'), encoding='utf-8'))['farben']}
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16


def rgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def voll(h): return rgb(h) + [255]
def leer(w, h): return np.zeros((h, w, 4), 'uint8')
def lin(c):
    c = np.asarray(c, float) / 255
    return np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
def srgb(l): return 255 * np.where(l > .0031308, 1.055 * np.power(np.maximum(l, 0), 1 / 2.4) - .055, l * 12.92)
def lab(c):
    x = lin(c) @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.95047, 1, 1.08883])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def weiter(m):
    """Maske um einen Pixel ausdehnen."""
    r = m.copy(); r[1:] |= m[:-1]; r[:-1] |= m[1:]; r[:, 1:] |= m[:, :-1]; r[:, :-1] |= m[:, 1:]
    return r


class Mischer:
    def __init__(s, farben, w=0.22, vor=None):
        """vor: Funktion, die das RGB-Feld (float) vor der Umsetzung anpasst (Helligkeit, Saettigung)."""
        fremd = [h for h in farben if h not in PALETTE]; assert not fremd, fremd
        s.K = np.array([rgb(h) for h in farben], float); s.vor = vor; L = lab(s.K); M, I, S = [], [], []
        for i in range(len(s.K)):
            for j in range(len(s.K)):
                for r in (0, .25, .5):
                    if (r == 0) != (i == j) or (r == .5 and i > j): continue
                    d = L[i] - L[j]
                    M.append(lab(srgb(lin(s.K[i]) * (1 - r) + lin(s.K[j]) * r))); I.append((i, j, r))
                    S.append(w * (2 * d[0] ** 2 + .35 * (d[1] ** 2 + d[2] ** 2)) * 4 * r * (1 - r))
        s.M = np.array(M); s.ij = np.array([x[:2] for x in I]); s.r = np.array([x[2] for x in I]); s.S = np.array(S)

    def __call__(s, bild, x0=0, y0=0):
        """Bild -> Palettenfarben (h, b, 3). x0/y0: Lage in der Szene, damit das Raster ueberall gleich liegt (stehende Pixel stehen auch in Animationen)."""
        a = np.asarray(bild.convert('RGB'), float)
        if s.vor: a = np.clip(s.vor(a), 0, 255)
        h, w = a.shape[:2]; u, inv = np.unique(a.reshape(-1, 3).round(), axis=0, return_inverse=True); L = lab(u); b = np.empty(len(u), int)
        for k in range(0, len(u), 400): b[k:k + 400] = (((L[k:k + 400, None] - s.M) ** 2).sum(-1) + s.S).argmin(1)
        b = b[inv.reshape(-1)].reshape(h, w); yy, xx = np.mgrid[:h, :w]
        return s.K[np.where(s.r[b] > BAYER[(yy + y0) % 4, (xx + x0) % 4], s.ij[b, 1], s.ij[b, 0])].astype('uint8')


def speichern(ordner, name, a):
    """RGB(A)-Feld speichern; Alpha nur 0/255, jede Farbe aus der Palette."""
    a = np.asarray(a, 'uint8')
    if a.shape[2] == 3: a = np.dstack([a, np.full(a.shape[:2], 255, 'uint8')])
    assert set(np.unique(a[..., 3])) <= {0, 255}, name
    fremd = {'#%02x%02x%02x' % tuple(c) for c in np.unique(a[a[..., 3] > 0][:, :3], axis=0)} - PALETTE
    assert not fremd, (name, fremd)
    a = a.copy(); a[a[..., 3] == 0] = 0
    os.makedirs(ordner, exist_ok=True); Image.fromarray(a, 'RGBA').save(os.path.join(ordner, name), optimize=True)
    return a


def bewegt(szene_roh, bilder, ab, mische, schwelle=48, maske=None, kasten=None):
    """PixelLab-Animation (/animate-with-text-v3 auf einen Ausschnitt der Szene) auf die wirklich bewegten Pixel eindampfen.

    bilder: Einzelbilder (Bild 0 = Ruhelage), ab: linke obere Ecke des Ausschnitts, maske(x, y): welche Szenenpixel sich ueberhaupt bewegen duerfen.
    Rueckgabe: Kasten [x, y, Breite, Hoehe] und Blatt (Bilder nebeneinander). Pixel, die sich in keinem Bild bewegen, kommen exakt aus der Szene, damit am Rand nichts
    springt; alle anderen in JEDEM Bild ganz aus der Animation (nie je Bild mischen: sonst fehlen einzelne Konturpixel). kasten: fester Kasten statt des kleinsten.
    Trotzdem jedes Einzelbild ansehen: PixelLab verschluckt gern im letzten Bild eine Kontur.
    """
    F = [np.asarray(b.convert('RGB'), int) for b in bilder]; h, w = F[0].shape[:2]; x0, y0 = ab
    basis = np.asarray(szene_roh.convert('RGB').crop((x0, y0, x0 + w, y0 + h)), int); yy, xx = np.mgrid[:h, :w]
    darf = np.ones((h, w), bool) if maske is None else maske(xx + x0, yy + y0)
    anders = [(np.abs(f - basis).sum(-1) > schwelle) & darf for f in F]; U = np.any(anders, 0); ys, xs = np.where(U)
    a, b, c, d = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    if kasten:
        kx, ky, kw, kh = kasten; assert kx <= x0 + a and ky <= y0 + c and kx + kw >= x0 + b and ky + kh >= y0 + d, ('Kasten zu klein', x0 + a, y0 + c, b - a, d - c)
        a, b, c, d = kx - x0, kx + kw - x0, ky - y0, ky + kh - y0
    n = b - a; blatt = leer(n * len(F), d - c)
    for i, f in enumerate(F):
        p = mische(Image.fromarray(np.where(U[..., None], f, basis).astype('uint8')), x0, y0)
        blatt[:, i * n:(i + 1) * n] = np.dstack([p, np.where(U, 255, 0)]).astype('uint8')[c:d, a:b]
    return [int(x0 + a), int(y0 + c), int(n), int(d - c)], blatt


def streifen(pfad, n=8):
    """Bilder eines Quellstreifens (nebeneinander)."""
    b = Image.open(pfad).convert('RGB'); w = b.width // n
    return [b.crop((i * w, 0, (i + 1) * w, b.height)) for i in range(n)]
