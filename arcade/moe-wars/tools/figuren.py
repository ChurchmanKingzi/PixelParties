# -*- coding: utf-8 -*-
"""MOE Wars: Figuren-Sheets backen (Molinda und die „Cute“-Creatures in acht Flugrichtungen, die Bosse, Monia als Ramme, MOE Bomb).

    python3 arcade/moe-wars/tools/figuren.py [name …]      → arcade/moe-wars/sprites/*.png + *.json
    (name = katzen, hunde, hasen, voegel, phoenix, monia, molinda, bosse, bombe; ohne Namen alle)

FORMAT (gemeinsam für alle Arcade-Spiele, passt zu data/hero-animations/*.json und data/creature-animations/*.json):
Spalten = Frames, Zeilen = `reihen` (bei acht Richtungen `r0`…`r7`: 0 = nach rechts, dann im Uhrzeigersinn in 45°-Schritten, also
2 = nach unten zum Betrachter, 4 = links, 6 = nach oben mit dem Rücken zum Betrachter). Der Körpermittelpunkt liegt in der Bildmitte.
Alles sind ganze Pixel in den Farben der Kartenfiguren; Alpha ist nur 0 oder 255.

HERKUNFT: So viel wie möglich sind Originalpixel der Kartenfiguren – die Idle-Sheets aus data/…-animations/ und Einzelposen aus dem
Sprite-Archiv (Kopien in tools/quellen/, damit das Skript ohne das Archiv läuft). Was je Figur Original und was ergänzt ist, steht im
Kommentar über ihrem Abschnitt. Ansichten der „Cute“-Creatures, die es im Original nicht gibt, stammen von PixelLab (pixellab.py). Diagonale Richtungen ohne eigene Originalpose entstehen aus der geraden Ansicht durch Lehnen und Kippen
(ganze Zeilen bzw. Spalten verschieben, `schraeg`) – so wie das Original selbst die Flügel aufrecht lässt und nur den Körper neigt.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image


HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HIER, '..', '..', '..'))
AUS = os.path.normpath(os.path.join(HIER, '..', 'sprites'))


# ── Helfer ────────────────────────────────────────────────────────────
def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def leer(h, w):
    return np.zeros((h, w, 4), np.uint8)


def raster(text, farben):
    z = [r for r in text.strip('\n').split('\n')]
    w = max(len(r) for r in z)
    a = leer(len(z), w)
    for y, r in enumerate(z):
        for x, c in enumerate(r):
            if c not in '. ':
                a[y, x] = (*rgb(farben[c]), 255)
    return a


def leg(ziel, a, x, y):
    """a mit linker oberer Ecke (x, y) über ziel legen; was herausragt, ist ein Fehler."""
    h, w = a.shape[:2]
    ys, xs = np.nonzero(a[..., 3])
    if len(ys) == 0:
        return
    x, y = int(round(x)), int(round(y))
    if ys.min() + y < 0 or xs.min() + x < 0 or ys.max() + y >= ziel.shape[0] or xs.max() + x >= ziel.shape[1]:
        raise RuntimeError('Pixel außerhalb der Leinwand: %s' % ((x, y, w, h, ziel.shape),))
    ziel[ys + y, xs + x] = a[ys, xs]


def spiegel(a):
    return a[:, ::-1].copy()


def sheet(d, n):
    p = os.path.join(ROOT, 'data', d + '-animations', n)
    m = json.load(open(p + '.json', encoding='utf-8'))
    im = np.array(Image.open(p + '.png').convert('RGBA'))
    w = m['frameWidth']
    return [im[:, k * w:(k + 1) * w].copy() for k in range(m['frames'])]


def quelle(name):
    """Original aus tools/quellen/ (Kopie aus dem Sprite-Archiv, damit das Skript ohne das zweite Repo läuft)."""
    return np.array(Image.open(os.path.join(HIER, 'quellen', name + '.png')).convert('RGBA'))


def farbmaske(a, farben):
    m = np.zeros(a.shape[:2], bool)
    for c in farben:
        c = rgb(c)
        m |= (a[..., 0] == c[0]) & (a[..., 1] == c[1]) & (a[..., 2] == c[2]) & (a[..., 3] > 0)
    return m


def nur(a, m):
    b = a.copy()
    b[~m] = 0
    return b


def scale2x(a):
    h, w = a.shape[:2]
    p = np.pad(a, ((1, 1), (1, 1), (0, 0)))
    v = p.view(np.uint32)[..., 0]
    P, A, B, C, D = v[1:-1, 1:-1], v[:-2, 1:-1], v[1:-1, 2:], v[1:-1, :-2], v[2:, 1:-1]
    o = np.zeros((h * 2, w * 2), np.uint32)
    o[0::2, 0::2] = np.where((C == A) & (C != D) & (A != B), A, P)
    o[0::2, 1::2] = np.where((A == B) & (A != C) & (B != D), B, P)
    o[1::2, 0::2] = np.where((D == C) & (D != B) & (C != A), C, P)
    o[1::2, 1::2] = np.where((B == D) & (B != A) & (D != C), D, P)
    return o[..., None].copy().view(np.uint8)


def drehe(a, grad, um=None, groesse=None):
    """Drehung im Uhrzeigersinn ohne Mischfarben: 90°-Schritte verlustfrei, sonst über 8-fache Scale2x-Vergrößerung (RotSprite)."""
    h, w = a.shape[:2]
    um = um or (w / 2, h / 2)
    n = groesse or (int(math.ceil(math.hypot(h, w))) + 2)
    if isinstance(n, int):
        n = (n, n)
    gross = scale2x(scale2x(scale2x(a)))
    r = math.radians(grad)
    co, si = math.cos(r), math.sin(r)
    o = leer(n[1], n[0])
    yy, xx = np.mgrid[0:n[1], 0:n[0]]
    dx, dy = xx + .5 - n[0] / 2, yy + .5 - n[1] / 2
    sx, sy = um[0] + dx * co + dy * si, um[1] - dx * si + dy * co
    ix, iy = np.floor(sx * 8 + 1e-6).astype(int), np.floor(sy * 8 + 1e-6).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < w * 8) & (iy < h * 8)
    o[ok] = gross[iy[ok], ix[ok]]
    return o


def speichern(name, reihen, ms, mehr):
    """reihen: Liste (Name, [Frames]); alle Frames werden mittig auf dieselbe Größe gebracht und gemeinsam beschnitten."""
    alle = [f for _, fr in reihen for f in fr]
    H, W = max(f.shape[0] for f in alle), max(f.shape[1] for f in alle)
    H += H % 2
    W += W % 2

    def mitte(f):
        o = leer(H, W)
        y, x = (H - f.shape[0]) // 2, (W - f.shape[1]) // 2
        o[y:y + f.shape[0], x:x + f.shape[1]] = f
        return o
    reihen = [(n, [mitte(f) for f in fr]) for n, fr in reihen]
    m = np.any([f[..., 3] > 0 for _, fr in reihen for f in fr], axis=0)
    ys, xs = np.nonzero(m)
    ry = int(min(ys.min(), H - 1 - ys.max()))          # gleichmäßig beschneiden: die Mitte bleibt die Mitte
    rx = int(min(xs.min(), W - 1 - xs.max()))
    fw, fh = W - 2 * rx, H - 2 * ry
    n = max(len(fr) for _, fr in reihen)
    o = leer(fh * len(reihen), fw * n)
    for z, (_, fr) in enumerate(reihen):
        for k in range(n):
            o[z * fh:(z + 1) * fh, k * fw:(k + 1) * fw] = fr[k % len(fr)][ry:H - ry, rx:W - rx]
    os.makedirs(AUS, exist_ok=True)
    Image.fromarray(o).save(os.path.join(AUS, name + '.png'), optimize=True)
    d = {'sheet': name + '.png', 'frameWidth': fw, 'frameHeight': fh, 'frames': n, 'frameMs': ms, 'loop': True,
         'layout': 'horizontal', 'reihen': [r for r, _ in reihen]}
    d.update(mehr)
    with open(os.path.join(AUS, name + '.json'), 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print('%-20s %d×%d, %d Frames, %d Reihen' % (name, fw, fh, n, len(reihen)))


# ── Cute Cat ──────────────────────────────────────────────────────────
# Originalposen: sitzend von vorn mit Flügelschlag (Idle-Sheet der Karte) und schräg nach oben fliegend im Profil („Trial of
# Annoyance“, 14×15). Die liegende Katze des Kartenbilds wird NICHT verwendet (Spielgestalter 31.12.2026). Die Raster unten sind diese Posen Pixel für Pixel, ohne die
# Flügel; wo im Original ein Flügel den Körper verdeckt, ist mit Fellfarbe ergänzt. NEU ist nur die Rückenansicht (Vorderansicht ohne
# Gesicht, mit Schwanz). Flügel in allen Ansichten: die Phasen des Idle-Sheets.
KATZE = {'C': '390820', 'E': 'ffacff', 'G': 'e66ae6', 'H': 'eed5ff', 'I': 'fff6ff', 'J': 'c59cf6', 'K': '297b00', 'L': '184100',
         'M': 'd5b4ff', 'N': 'ac7bee', 'O': '944ad5', 'S': '000000'}

# ── Cute Bunny, Cute Cat ──────────────────────────────────────────────
# Von vorn (Hase) bzw. schräg von vorn (Katze) gibt es die Figur als Original-Idle. Die übrigen Körper hat PixelLab aus dem Original ohne
# Flügel gedreht, danach wurden Gesichter und Rückansichten bereinigt (quellen/pixellab/*_koerper.png). Der Körper ist je Ansicht fest; die
# Flügel sind immer die Originalflügel der Idle, als eigene Ebenen vor bzw. hinter dem Körper (der dem Betrachter nahe liegt davor).
HASE = {'E': '1f2439', 'F': 'dce1f5', 'G': 'ffb3d4', 'H': 'b7c1ea', 'I': 'eceff9', 'J': '8e9fdf', 'K': 'd7739e', 'L': 'f0f3fb',
        'M': '000100', 'N': 'f4f5fb', 'O': 'cccccc', 'P': 'ffffff', 'Q': 'c8d0ef', 'R': 'd6dcf3', 'S': '7488d7'}
HUB_ALLE = (0, 1, 1, 0, -1, -2, -2, -1)                # Auf und Ab aller Gegner, in jeder Richtung gleich: der Abschlag hebt die Figur
HASE_FL = ['000000', '404040', '333333', '262626']
SCHLAG14 = (0, 2, 4, 5, 7, 9, 11, 12)                 # acht Phasen aus dem 14-Bilder-Schlag der Idle


def koerper(tier, ansichten):
    """Feste Körper je Ansicht aus quellen/pixellab/<tier>_koerper.png (je 64×64 nebeneinander)."""
    a = np.array(Image.open(os.path.join(HIER, 'quellen', 'pixellab', tier + '_koerper.png')).convert('RGBA'))
    return {v: a[:, k * 64:(k + 1) * 64].copy() for k, v in enumerate(ansichten)}


def originalfluegel(f, farben, mitte, gelenk_l, gelenk_r):
    """Flügel eines Idle-Bildes als zwei Ebenen, so verschoben, dass ihr Gelenk (gegeben als (x, y) im Idle-Bild) auf (32, 32) liegt."""
    fl = nur(f, farbmaske(f, farben))
    aus = []
    for seite, (gx, gy) in ((slice(0, mitte), gelenk_l), (slice(mitte, None), gelenk_r)):
        m = np.zeros_like(fl)
        m[:, seite] = fl[:, seite]
        o = leer(64, 64)
        leg(o, m, 32 - gx, 32 - gy)
        aus.append(o)
    return aus


def aufbauen(leib, hinten, vorn, hub, darueber=None):
    """Ebenen übereinander: Flügel hinter dem Körper, Körper, Flügel davor – je (Flügelbild, Gelenk x, Gelenk y); alles hebt sich gemeinsam."""
    o = leer(64, 64)
    for f, x, y in hinten:
        leg(o, f, x - 32, y - 32)
    leg(o, leib, 0, 0)
    for f, x, y in vorn:
        leg(o, f, x - 32, y - 32)
    if darueber:                                       # Ausschnitt des Körpers, der über den Flügeln liegt (Schwanz auf dem Rücken)
        x, y, b, h = darueber
        teil = leer(64, 64)
        teil[y:y + h, x:x + b] = leib[y:y + h, x:x + b]
        leg(o, teil, 0, 0)
    return np.roll(o, hub, axis=0)


def hasen():
    idle = sheet('creature', 'cute-bunny')
    leib = koerper('hase', ('s', 'sw', 'w', 'nw', 'n'))
    an = {k: [] for k in ('s', 'sw', 'w', 'nw', 'n')}
    for p, k in enumerate(SCHLAG14):
        li, _ = originalfluegel(idle[k], HASE_FL, 21, (13, 14), (24, 14))
        re = np.roll(spiegel(li), 1, axis=1)           # Gegenstück, Gelenk bleibt auf Spalte 32
        h = HUB_ALLE[p]
        an['s'].append(aufbauen(leib['s'], [(li, 27, 33), (re, 37, 33)], [], h))
        an['sw'].append(aufbauen(leib['sw'], [(li, 27, 33)], [(re, 36, 32)], h))
        an['w'].append(aufbauen(leib['w'], [(re, 31, 31)], [(re, 34, 33)], h))
        an['nw'].append(aufbauen(leib['nw'], [(re, 35, 34)], [(li, 27, 36)], h))
        an['n'].append(aufbauen(leib['n'], [], [(li, 27, 36), (re, 36, 36)], h))
    richtungen('cute-bunny-flug', an, 55, {'creature': 'Cute Bunny'})


def dunkler(a, karte):
    """Farben nach Karte ersetzen (fernere Flügel, Farbvarianten)."""
    o = a.copy()
    for alt, neu in karte.items():
        o[farbmaske(a, [alt])] = (*rgb(neu), 255)
    return o


KATZE_FERN = {'c4c9cc': 'a3a1a6', 'a3a1a6': '848286'}
KATZE_FL = ['3f3e40', 'c4c9cc', 'a3a1a6', '848286']
SCHLAG8 = (0, 1, 3, 4, 6, 7, 9, 10)                    # acht Phasen aus dem 12-Bilder-Schlag der Idle


def richtungen(name, an, ms, mehr):
    """an: Ansichten 'e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne' als Framelisten; fehlende linke/rechte entstehen durch Spiegeln."""
    paar = {'e': 'w', 'se': 'sw', 'ne': 'nw', 'w': 'e', 'sw': 'se', 'nw': 'ne'}
    reihen = []
    for d, v in enumerate(('e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne')):
        reihen.append(('r%d' % d, an[v] if v in an else [spiegel(f) for f in an[paar[v]]]))
    speichern(name, reihen, ms, dict(mehr, richtungen=8))
    return reihen


def katzen():
    idle = sheet('creature', 'cute-cat')
    augen = [y for y in range(20) if farbmaske(idle[0], ['297b00'])[y].any()][0]
    leib = koerper('katze', ('s', 'w', 'nw', 'n'))
    an = {k: [] for k in ('se', 's', 'w', 'nw', 'n')}
    for p, k in enumerate(SCHLAG8):
        li, _ = originalfluegel(idle[k], KATZE_FL, 14, (12, 12), (20, 12))
        # Gegenstück des linken Flügels (Gelenk bleibt auf Spalte 32); der ferne Flügel ist einen Ton dunkler
        re = np.roll(spiegel(li), 1, axis=1)
        h = HUB_ALLE[p]
        o = leer(64, 64)                               # schräg nach vorn: das Idle-Bild selbst
        kopf = [y for y in range(20) if farbmaske(idle[k], ['297b00'])[y].any()][0]
        leg(o, idle[k], 16, 21 + augen - kopf)         # die Idle wippt selbst: Augenhöhe festhalten, das Auf und Ab kommt nur aus h
        an['se'].append(np.roll(o, h, axis=0))
        an['s'].append(aufbauen(leib['s'], [(li, 28, 35), (re, 34, 35)], [], h))
        an['w'].append(aufbauen(leib['w'], [(dunkler(re, KATZE_FERN), 30, 29)], [(re, 33, 31)], h))
        an['nw'].append(aufbauen(leib['nw'], [(re, 36, 32)], [(li, 29, 34)], h))
        an['n'].append(aufbauen(leib['n'], [], [(li, 28, 33), (re, 34, 33)], h, (30, 32, 4, 6)))
    reihen = richtungen('cute-cat-flug', an, 60, {'creature': 'Cute Cat'})
    # Minis stärkere Katzen: Fell, Ohren und Flügel umgefärbt
    VAR = {
        'cute-cat-rot': ('Cute Cat (red, fast)', {'fff6ff': 'ffdada', 'eed5ff': 'ff9a9a', 'd5b4ff': 'ff8080', 'c59cf6': 'e94e53', 'ac7bee': 'c0141c', '944ad5': '8c0014',
                                      'ffacff': 'fff196', 'e66ae6': '8c0014', '297b00': 'ffdd00', '184100': 'c68206', '390820': '3a0000', 'c4c9cc': 'ff8566', 'a3a1a6': 'd9483a', '848286': 'a3202a', '3f3e40': '4b0a10'}),
        'cute-cat-gold': ('Cute Cat (gold, spread)', {'fff6ff': 'fffbd2', 'eed5ff': 'ffe469', 'd5b4ff': 'ffd61a', 'c59cf6': 'f9ac20', 'ac7bee': 'be680e', '944ad5': '8b5b04',
                                       'ffacff': 'ff9b3a', 'e66ae6': 'cf5f00', '297b00': '1788bd', '184100': '02398c', '390820': '4a2a10', 'c4c9cc': 'fff8e8', 'a3a1a6': 'f7e0b5', '848286': 'd1a148', '3f3e40': '72541d'}),
        'cute-cat-nacht': ('Cute Cat (night, fast + spread)', {'fff6ff': '7e41ba', 'eed5ff': '58238c', 'd5b4ff': '47117e', 'c59cf6': '401a66', 'ac7bee': '2b0b47', '944ad5': '1a0a3a',
                                         'ffacff': 'fa6bed', 'e66ae6': 'f821e3', '297b00': 'ff1a1a', '184100': 'c80000', '390820': '08060c', 'c4c9cc': '535353', 'a3a1a6': '3e3e51', '848286': '282834', '3f3e40': '08060c'}),
    }
    for n, (karte, t) in VAR.items():
        speichern(n, [(r, [dunkler(f, t) for f in fr]) for r, fr in reihen], 45, {'creature': karte, 'richtungen': 8})


# ── Cute Dog ──────────────────────────────────────────────────────────
# Original gibt es nur das Profil. Daraus (ohne den angelegten Flügel: quellen/pixellab/hund_vorlage.png) hat PixelLab die übrigen Richtungen, die
# ausgebreiteten Flügel und den Schlag gezeichnet; Rezept und Eingaben: pixellab.py. Hier werden die Streifen nur auf die Farben des Originals
# gesetzt, gespiegelt und zum Blatt gebaut.
def farbtreu(a, farben, grau_trennen=True):
    """Jedes Pixel auf die nächste Farbe der Originalfigur setzen (gewichteter RGB-Abstand): PixelLab liefert Zwischentöne.
    grau_trennen: Fast graue Pixel (Federn) bekommen nur graue Farben, sonst mischt sich z. B. das Blaugrau der Augen in die Flügel.
    Aus bei Figuren mit fast weißem, leicht getöntem Fell (Katze, Hase): dort gäbe es sonst nur Schwarz als „Grau“."""
    P = np.array([rgb(c) for c in farben], int)
    m = a[..., 3] > 127
    o = np.zeros_like(a)
    q = a[m][:, :3].astype(int)
    d = ((q[:, None] - P[None]) ** 2 * np.array([3, 5, 2])).sum(-1)
    if grau_trennen:
        d[np.ix_(np.ptp(q, axis=1) < 22, np.ptp(P, axis=1) > 6)] += 10 ** 7
    o[m, :3] = P[d.argmin(1)]
    o[m, 3] = 255
    return o


def pixellab(tier, ansicht):
    """Acht Bilder einer Ansicht aus quellen/pixellab/<tier>_<ansicht>.png (je 64×64)."""
    a = np.array(Image.open(os.path.join(HIER, 'quellen', 'pixellab', '%s_%s.png' % (tier, ansicht))).convert('RGBA'))
    return [a[:, k * 64:(k + 1) * 64].copy() for k in range(8)]


HUND_FARBEN = ['665a3e', 'eee6b4', 'cdc594', '413100', '3a4557', 'ffffff', '15120b', 'd7739e', '660000', '7a0000', 'aca47b', '94835a', '3e0000',
               '000000', '232323', '373737', '555555', '6f6f6f']


def fluegel_ebenen(bild, koerper):
    """Ein PixelLab-Bild in linken und rechten Flügel zerlegen und beide so verschieben, dass sie zum festen Körper passen.
    Der Versatz ist die Lage des gezeichneten Körpers gegenüber dem festen (beste Deckung im Umkreis von 6 Pixeln)."""
    f = farbtreu(bild, HUND_FARBEN)
    grau = farbmaske(f, HUND_FEDERN)
    leib = (f[..., 3] > 0) & ~grau
    ziel = koerper[..., 3] > 0
    _, dy, dx = max(((leib & np.roll(ziel, (y, x), (0, 1))).sum(), y, x) for y in range(-6, 7) for x in range(-3, 4))
    # Nase, Pupillen und Umrisse sind auch schwarz: nur große zusammenhängende Flächen sind Flügel
    marke, n = np.zeros(grau.shape, int), 0
    groesse = {}
    for y, x in zip(*np.nonzero(grau)):
        if marke[y, x]:
            continue
        n += 1
        stapel, marke[y, x], groesse[n] = [(y, x)], n, 0
        while stapel:
            q, r = stapel.pop()
            groesse[n] += 1
            for u in (-1, 0, 1):
                for w in (-1, 0, 1):
                    if 0 <= q + u < 64 and 0 <= r + w < 64 and grau[q + u, r + w] and not marke[q + u, r + w]:
                        marke[q + u, r + w] = n
                        stapel.append((q + u, r + w))
    fl = np.isin(marke, [k for k, g in groesse.items() if g > 24])
    mitte = int(np.round(np.nonzero(leib)[1].mean()))
    aus = []
    for seite in (slice(0, mitte), slice(mitte, 64)):
        m = np.zeros_like(fl)
        m[:, seite] = fl[:, seite]
        aus.append(np.roll(nur(f, m), (-dy, -dx), (0, 1)))
    return aus


HUND_FEDERN = ['000000', '232323', '373737', '555555', '6f6f6f']
HUND_VOR = {'s': '', 'sw': 'r', 'w': 'r', 'nw': 'l', 'n': 'lr'}     # welche Flügel VOR dem Körper liegen (der dem Betrachter nahe)
HUND_ENGER = {'s': (2, 2), 'nw': (0, 3), 'n': (1, 1)}              # Flügel (links, rechts) so viele Pixel zur Mitte, damit keine Lücke bleibt


def hunde():
    """Fester Körper je Ansicht + zwei Flügel-Ebenen: Gesicht und Umriss sind in jedem Bild identisch, nur Flügel und Höhe ändern sich."""
    reihe = np.array(Image.open(os.path.join(HIER, 'quellen', 'pixellab', 'hund_koerper.png')).convert('RGBA'))
    an = {}
    for k, v in enumerate(('s', 'sw', 'w', 'nw', 'n')):
        koerper = reihe[:, k * 64:(k + 1) * 64].copy()
        an[v] = []
        for p, f in enumerate(pixellab('hund', v)):
            li, re = fluegel_ebenen(f, koerper)
            eng = HUND_ENGER.get(v, (0, 0))
            ebenen = {'l': np.roll(li, eng[0], axis=1), 'r': np.roll(re, -eng[1], axis=1)}
            o = leer(64, 64)
            for s in 'lr':
                if s not in HUND_VOR[v]:
                    leg(o, ebenen[s], 0, 0)
            leg(o, koerper, 0, 0)
            for s in HUND_VOR[v]:
                leg(o, ebenen[s], 0, 0)
            if v == 'n':                               # der Ringelschwanz steht vom Rücken ab, also vor den Flügelwurzeln
                o[33:39, 30:35] = np.where(koerper[33:39, 30:35, 3:] > 0, koerper[33:39, 30:35], o[33:39, 30:35])
            an[v].append(np.roll(o, HUB_ALLE[p], axis=0))
    richtungen('cute-dog-flug', an, 60, {'creature': 'Cute Dog'})


# ── Cute Bird, Cute Phoenix ───────────────────────────────────────────
# Vogel: von vorn das Idle-Sheet (Schnabel unten); die übrigen Ansichten samt Flügelschlag stammen von PixelLab (quellen/pixellab/vogel_*.png)
# und werden hier nur auf die Farben des Originals gesetzt. Phönix: das Idle-Sheet in allen Richtungen gedreht, Diagonalen geputzt.
VOGEL_FARBEN = ['55558b', 'a5a5cf', 'ccccff', 'f6ffff', 'ff76ff', '000000']
VOGEL_GOLD = {'55558b': 'c68206', 'a5a5cf': 'fbe181', 'ccccff': 'fff8e8', 'f6ffff': 'ffffff', 'ff76ff': 'fe6794'}


def mittig(a, W, H, dx=0, dy=0):
    o = leer(H, W)
    leg(o, a, (W - a.shape[1]) // 2 + dx, (H - a.shape[0]) // 2 + dy)
    return o


def voegel():
    idle = sheet('creature', 'cute-bird')
    an = {'s': []}
    for p, k in enumerate((0, 2, 3, 4, 6, 9, 10, 11)):  # ein Schlag = 12 Bilder; Körpermitte bei (19, 9)
        o = leer(64, 64)
        leg(o, idle[k], 32 - 19, 32 - 9)
        an['s'].append(np.roll(o, HUB_ALLE[p], axis=0))
    for v in ('sw', 'w', 'nw', 'n'):
        an[v] = [np.roll(farbtreu(f, VOGEL_FARBEN, False), HUB_ALLE[p], axis=0) for p, f in enumerate(pixellab('vogel', v))]
    reihen = richtungen('cute-bird-flug', an, 50, {'creature': 'Cute Bird'})
    # Monamis Helfer: dieselben Vögel in Weiß-Gold, damit man sie von den feindlichen unterscheidet
    speichern('cute-bird-helfer', [(r, [dunkler(f, VOGEL_GOLD) for f in fr]) for r, fr in reihen], 50,
              {'creature': 'Cute Bird (Monami\'s helper)', 'richtungen': 8})


def flackern(a, k, x0, staerke=1.3, n=8):
    """Flammenschweif nach rechts: jede Zeile wird ab Spalte x0 um ganze Pixel länger oder kürzer (Phase k von n), nichts wird gemischt."""
    h, w = a.shape[:2]
    o = leer(h, w + 4)
    o[:, :w] = a
    for y in range(h):
        d = int(round(staerke * math.sin(2 * math.pi * (k / n + y * .37))))
        if d == 0 or not a[y, x0:, 3].any():
            continue
        z = np.zeros((w + 4, 4), np.uint8)
        z[:x0] = a[y, :x0]
        if d > 0:
            z[x0:x0 + d] = a[y, x0]
            z[x0 + d:w + d] = a[y, x0:]
        else:
            z[x0:w + d] = a[y, x0 - d:]
        o[y] = z
    return o


def putzen(a, klein=3, zacken=True):
    """Nach einer 45°-Drehung: lose Krümel (Inseln unter `klein` Pixeln) entfernen, Ein-Pixel-Löcher mit der häufigsten Nachbarfarbe
    schließen und Ein-Pixel-Zacken an der Kante abnehmen. Es entstehen keine neuen Farben."""
    o = a.copy()
    h, w = o.shape[:2]
    m = o[..., 3] > 0
    gesehen = np.zeros_like(m)
    for y0 in range(h):
        for x0 in range(w):
            if not m[y0, x0] or gesehen[y0, x0]:
                continue
            insel, stapel = [], [(y0, x0)]
            gesehen[y0, x0] = True
            while stapel:
                y, x = stapel.pop()
                insel.append((y, x))
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        yy, xx = y + dy, x + dx
                        if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not gesehen[yy, xx]:
                            gesehen[yy, xx] = True
                            stapel.append((yy, xx))
            if len(insel) < klein:
                for y, x in insel:
                    o[y, x] = 0
    for _ in range(2):
        m = o[..., 3] > 0
        p = np.pad(m, 1)
        n4 = p[:-2, 1:-1].astype(int) + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]
        for y, x in zip(*np.nonzero(~m & (n4 == 4))):  # Loch
            nb = [tuple(o[y + dy, x + dx]) for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1))]
            o[y, x] = max(set(nb), key=nb.count)
        if zacken:
            o[m & (n4 <= 1)] = 0                       # Zacke
    return o


def phoenix():
    """In allen Richtungen dieselbe Figur in derselben Größe: das Idle-Sheet (Kopf unten = fliegt zum Betrachter, die Flammen wehen
    hinterher). r0/r4/r6 sind verlustfreie 90°-/180°-Drehungen, die Diagonalen 45°-Drehungen mit geputzter Kante; der kleine Kopf wird
    dort aus dem Original neu gesetzt (gleiche Pixel, um 45° gezeichnet)."""
    idle = sheet('creature', 'cute-phoenix')
    W = H = 72
    um = (22, 36)                                      # Körpermitte über dem Kopf
    KOPF = raster('''
.FCBC
ECBCB
EBCCF
EEBE.
.EE..''', {'B': 'f47b22', 'C': 'f6e70e', 'E': '9f2320', 'F': 'ff8bff'})   # Spitze unten links
    an = {'s': [], 'n': [], 'w': [], 'sw': [], 'nw': []}
    for k in range(8):
        f = idle[(k * 9) // 2]
        o = leer(H, W)
        leg(o, f, W // 2 - um[0], H // 2 - um[1])
        an['s'].append(o)
        an['w'].append(np.rot90(o, -1).copy())         # Kopf links
        an['n'].append(np.rot90(o, 2).copy())
        d = putzen(drehe(f, 45, um, W))
        # Kopf: die Drehung zerreißt seine sechs Umrisspixel; dort, wo sie gelandet sind, sitzt der neu gesetzte Kopf
        alt = farbmaske(d, ['9f2320', 'ff8bff'])
        ys, xs = np.nonzero(alt)
        d[alt] = (*rgb('f6e70e'), 255)
        ky, kx = int(round(ys.mean())) - 1, int(round(xs.mean())) - 3
        d[ky:ky + 5, kx:kx + 5][KOPF[..., 3] > 0] = KOPF[KOPF[..., 3] > 0]
        an['sw'].append(d)
        an['nw'].append(np.rot90(d, -1).copy())        # 135°: Kopf oben links
    richtungen('cute-phoenix-flug', an, 70, {'creature': 'Cute Phoenix'})


def monia():
    """Monia rammt kopfvoran: die Originalpose aus MotiveCoolhalla (Ebene 105, 45×31: Monia waagerecht nach links, Kopf voran, die Fäuste
    brennen nach hinten). Das Original ist weichgezeichnet (Bewegungsunschärfe); hier ist es hart gemacht: Alpha an der Schwelle 0/255,
    jede Farbe auf die nächste Farbe ihres Idle-Sheets. Die Flammen flackern zeilenweise. Richtungen: 90°-Schritte verlustfrei, 45° gedreht."""
    pal = {}
    for f in sheet('hero', 'cool-rescuer-monia'):
        for c in f[f[..., 3] > 0].reshape(-1, 4):
            pal[tuple(int(v) for v in c[:3])] = pal.get(tuple(int(v) for v in c[:3]), 0) + 1
    pal = np.array([k for k, v in pal.items() if v > 20])
    a = quelle('monia_ramme_L127')
    hart = a.copy()
    d = ((a[..., None, :3].astype(int) - pal[None, None]) ** 2).sum(-1)
    hart[..., :3] = pal[d.argmin(-1)]
    hart[..., 3] = 255
    hart[a[..., 3] < 110] = 0
    r, g, bl = (hart[..., i].astype(int) for i in range(3))
    feuer = (hart[..., 3] > 0) & (r > 180) & (r > bl + 50) & ((np.arange(31)[:, None] < 11) | (np.arange(31)[:, None] > 18)) & (np.arange(45)[None] > 13)
    flamme, koerper = nur(hart, feuer), nur(hart, ~feuer)
    W = H = 66
    an = {'w': [], 'sw': [], 'nw': [], 's': [], 'n': []}
    for k in range(8):
        o = leer(31, 49)
        leg(o, flackern(flamme, k, 17, 1.6), 0, 0)
        leg(o, koerper, 0, 0)
        if k in (2, 3, 6):                              # Flammenkern springt: hellste Farbe ↔ Gelb
            o = dunkler(o, {'f7f5b8': 'f6e70e'} if k != 3 else {'f6e70e': 'f7f5b8'})
        um = (15, 15.5)                                 # Körpermitte (Schultern)
        an['w'].append(drehe(o, 0, um, W))
        an['s'].append(np.rot90(an['w'][-1], 1).copy())   # Kopf nach unten
        an['n'].append(np.rot90(an['w'][-1], -1).copy())
        an['sw'].append(drehe(o, -45, um, W))
        an['nw'].append(drehe(o, 45, um, W))
    richtungen('monia-ramme', an, 60, {'hero': 'Cool Rescuer Monia'})


# ── Molinda ───────────────────────────────────────────────────────────
# Flügel: der Schlag der überarbeiteten Idle (animations/cute-angel-molinda/idle.png), Pixel für Pixel, ohne die gefalteten Phasen.
# In den Rückansichten sitzen sie am Rücken, also vor der ganzen Figur; die Wurzeln liegen 2 px neben der Mitte.
MOL_FLUEGEL = ['f6ffff', 'ccccff', '9999ff', '9966ff']


def molinda_fluegel(f):
    """Flügel eines Idle-Frames (54×40) ohne Körper und Herzchen; dazu der Schwebe-Versatz des Körpers."""
    a = f[..., 3] > 0
    oben = int(np.nonzero(a[:, 25:29].any(axis=1))[0].min())      # Haarspitze: Zeile 7 ohne Versatz
    bob = oben - 7
    m = np.zeros(a.shape, bool)
    yy, xx = np.mgrid[0:f.shape[0], 0:f.shape[1]]
    grenze = 25 + bob
    aussen = np.where(yy < grenze, (xx < 21) | (xx > 32), (xx < 18) | (xx > 35))
    hell = farbmaske(f, MOL_FLUEGEL)
    rand = farbmaske(f, ['292929'])
    m = aussen & (hell | rand) & (yy < 30 + bob)
    # Randpixel zählen nur, wenn sie an Flügelfläche grenzen (sonst sind es Hand oder Schuh)
    nah = np.zeros_like(hell)
    h2 = hell & aussen
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            nah |= np.roll(np.roll(h2, dy, 0), dx, 1)
    m &= hell | nah
    o = np.roll(nur(f, m), -bob, axis=0)
    o[:, 27:] = o[:, 26::-1]                         # rechter Flügel = Spiegelbild des linken (vor dem rechten schwebt im Original das Herz)
    return o, bob


def molinda_paar(fl, rein=4, mitte=27, frei=2):
    """Beide Flügel um `rein` Pixel zur Mitte rücken. Zeilen, die in der Vorderansicht am Kopf oder Rumpf enden, laufen bis `frei` Pixel
    neben die Mitte und schließen dort mit einem Umrisspixel (Flügelwurzel am Rücken)."""
    h, w = fl.shape[:2]
    o = leer(h, w)
    rand = (*rgb('292929'), 255)
    for y in range(h):
        xs = np.nonzero(fl[y, :mitte, 3])[0]
        if len(xs):
            o[y, xs + rein] = fl[y, xs]
            if xs.max() >= (20 if y < 25 else 17):
                e = mitte - frei - 1
                o[y, xs.max() + rein:e] = fl[y, xs.max()]
                o[y, e] = rand
    o[:, mitte:] = o[:, mitte - 1::-1]
    # Wurzel oben und unten schließen
    a = o[..., 3] > 0
    for x in (mitte - frei - 1, mitte - frei - 2, mitte + frei, mitte + frei + 1):
        ys = np.nonzero(a[:, x])[0]
        if len(ys):
            o[ys.min(), x] = rand
            o[ys.max(), x] = rand
    return o


def molinda():
    """Molinda in acht Flugrichtungen. Von vorn (r2) ist der Körper das Original-Idle ohne Flügel und Herzchen; die übrigen Ansichten hat
    PixelLab daraus gedreht (quellen/pixellab/molinda_koerper.png). Links und rechts sind verschieden gezeichnet: Ihr Pony verdeckt
    das rechte Auge, nach rechts (r0) ist das Gesicht deshalb fast ganz unter Haar. Die Flügel sind in allen Richtungen die Originalflügel der Idle."""
    idle = quelle('molinda_idle75')
    # Schlag ohne Zusammenklappen: waagerecht (2) → hoch (6) → weit (9) → halb unten (11, 12) → zurück
    FOLGE = (2, 3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 11)
    HUB = (1, 0, 0, 0, 0, 0, -1, -1, -1, -1, 0, 1)      # der Abschlag hebt den Körper
    n = len(FOLGE)
    leib = koerper('molinda', ('s', 'sw', 'w', 'nw', 'n', 'ne', 'se', 'e'))

    def haelften(f):                                   # Flügelpaar (54×40, Mitte 27) auf die 64er-Leinwand, getrennt in links und rechts
        o = leer(64, 64)
        leg(o, f, 5, 11)
        li, re = o.copy(), o.copy()
        li[:, 32:] = 0
        re[:, :32] = 0
        return {'l': li, 'r': re}
    vorn, eng = [], []                                 # Flügel hinter dem Körper wie im Original / mit geschlossener Wurzel für den Rücken
    for k in FOLGE:
        fl = molinda_fluegel(idle[:, k * 54:(k + 1) * 54])[0]
        vorn.append(haelften(fl))
        eng.append(haelften(molinda_paar(fl)))
    fern = {'f6ffff': 'ccccff', 'ccccff': '9999ff', '9999ff': '9966ff'}
    # je Ansicht: Flügel hinter dem Körper, Flügel davor als (Seite, dx, dy, fern?). Davor heißt vor der GANZEN Figur, auch vor Kopf und Haar:
    # von hinten beide, schräg von hinten und im Profil der dem Betrachter nahe (Spielgestalter 31.12.2026)
    LAGE = {'s': ([('l', 0, 0, 0), ('r', 0, 0, 0)], []),
            'sw': ([('l', 3, 0, 0), ('r', 1, 0, 0)], []),
            'w': ([('r', -1, -3, 1)], [('r', 0, 0, 0)]),
            'e': ([('l', 1, -3, 1)], [('l', 0, 0, 0)]),
            'nw': ([('r', 1, -1, 0)], [('l', 3, 1, 0)]),
            'n': ([], [('l', 0, 0, 0), ('r', 0, 0, 0)]),
            'ne': ([('l', -1, -1, 0)], [('r', -3, 1, 0)]),
            'se': ([('l', -1, 0, 0), ('r', -3, 0, 0)], [])}
    an = {}
    for v, (hinten, davor) in LAGE.items():
        kopf, mitte_, beine = leib[v].copy(), leib[v].copy(), leib[v].copy()
        kopf[32:] = 0                                  # Kopf mit Haar bis zum Nacken
        mitte_[:32] = 0                                # langes Haar, Arme, Kleid: schwingt 1 Bild nach
        mitte_[39:] = 0
        beine[:39] = 0                                 # Beine: 2 Bilder nach
        an[v] = []
        for k in range(n):
            o = leer(64, 64)
            hk, hr, hb = HUB[k], HUB[(k - 1) % n], HUB[(k - 2) % n]
            paar = vorn[k] if v == 's' else eng[k]

            def fluegel(liste):
                for s, dx, dy, f in liste:
                    leg(o, dunkler(paar[s], fern) if f else paar[s], dx, dy + hk)
            fluegel(hinten)
            for teil, h in ((beine, hb), (mitte_, hr)):  # jedes Teil auch eine Zeile höher: beim Nachschwingen geht keine Lücke auf
                leg(o, teil, 0, h - 1)
                leg(o, teil, 0, h)
            leg(o, kopf, 0, hk)
            fluegel(davor)
            an[v].append(np.roll(o, -4, axis=0))       # Bildmitte = Trefferstelle: das kleine Herz liegt auf der Brust, nicht auf dem Gesicht
    richtungen('molinda-flug', an, 50, {'hero': 'Cute Angel Molinda'})


# ── Bosse und Helferin Monami ─────────────────────────────────────────
# Von vorn (r2) ist jede Figur Bild für Bild ihr Original-Idle. Für die übrigen Richtungen hat PixelLab den Körper ohne Flügel gedreht, danach
# wurden Gesichter von Hand nachgezogen (quellen/pixellab/boss_*_koerper.png, erstes Feld = dieser Körper von vorn). Flügel, Auf und Ab und
# alles, was sich im Original sonst bewegt (Schmuck, Funken, Blitze, Minis offener Mund), kommen aus der Idle und laufen in ALLEN Richtungen
# mit (Spielgestalter 31.12.2026). Der Bildmittelpunkt ist der des Idle-Blatts: die Trefferkreise in bosse.js gelten weiter.
#   blatt   Idle · mitte: Körpermitte im Idle-Bild (x = Spalte links der Mitte)
#   fluegel Zeile des Schulterblatts im 64er-Feld, `schlaege` = Flügelschläge je Schleife: eigene, vollständige Flügel, Wurzel auf (40, 32),
#           in jeder Ansicht fest auf ihrem Punkt (BOSS_WURZEL). Nur Mini: Sie trägt je Seite mehrere kleine Flügel übereinander, dieselben wie die Cute Cat (gleiche Form und Farben): mini_fluegel
#   wurzel  (Spalten neben der Mitte, Zeile des Schulterblatts, Bogen darüber, darunter, Zeile der Flügelspitze – bei
#           Megu (Zeile, Spalten neben der Mitte) = Oberkante des Flügels dort – oder None): wurzelfluegel. Ohne `wurzel` und `fluegel`: gerade Kante.
#           `saum` = Ton der Innenkante
#   aussen  Wurzeln der eigenen Flügel vor der Figur so viele Pixel weiter außen
#   arm     (rechte Spalte, Zeilen von, bis) des gehobenen Arms schräg rechts oben: der ferne Flügel liegt darüber
#   fern    False: im Profil keinen zweiten Flügel dahinter zeichnen
#   saum_davor  Ton der Innenkante, wenn der Flügel vor der Figur liegt
#   schraeg schräg von hinten sitzt der Flügel vor der Figur so viele Pixel weiter außen
#   ab      im Profil so weit nach hinten · schmuck: Farben, die nie Flügel sind · funken: lose Stücke der Idle laufen mit
#   blitz   (Farben, Kasten im 64er-Feld, Verschiebung je Ansicht)
BOSS_SEITEN = ('s', 'sw', 'w', 'nw', 'n', 'ne', 'e', 'se')
BOSS = {
    'melissa': {'blatt': 'cute-meanie-melissa', 'mitte': (21, 21), 'rein': 4, 'hinten': 2, 'ab': 0, 'wurzel': (3, 37, .3, .34, 20), 'saum': '232323',
                'schmuck': ['ffb3e6', 'ff66cc', 'd13a9a']},
    'mini': {'blatt': 'cute-annoyance-mini', 'mitte': (21, 17), 'fluegel': 33, 'schlaege': 4, 'aussen': 3},
    'magenta': {'blatt': 'cute-nerd-magenta', 'mitte': (32, 22), 'rein': 3, 'frei': 2, 'hinten': 2, 'ab': 0,
                'blitz': (['ffffff', 'e8ffff', '9fe8ff'], (30, 22, 41, 34), {'sw': (-1, 0), 'se': (-4, 0), 'w': (-4, 0), 'e': (-1, 0)})},
    'monami': {'blatt': 'cute-ditz-monami', 'mitte': (46, 50), 'rein': 1, 'frei': 4, 'hinten': 2, 'ab': 2,
               'schmuck': ['93324f', 'fc98ae', 'fae5e7', 'f75981']},
    'mary': {'blatt': 'cute-princess-mary', 'mitte': (45, 46), 'rein': 4, 'frei': 4, 'hinten': 1, 'ab': 2, 'funken': True,
             'blitz': (['ffffff', 'ffef93', 'ffd900'], (22, 6, 42, 24), {v: (0, 0) for v in BOSS_SEITEN})},
    'megu': {'blatt': 'cute-starlet-megu', 'mitte': (28, 21), 'rein': 5, 'hinten': 2, 'ab': 1, 'funken': True,
             'wurzel': (2, 35, .2, .3, (18, 10)), 'saum': '040000', 'fern': False},
    'mirjam': {'blatt': 'mirjam-the-fallen-cute-angel', 'mitte': (15, 17), 'rein': 0, 'hinten': 0, 'ab': 0, 'schraeg': 1, 'arm': (27, 26, 37),
               'wurzel': (1, 31, .16, .3, None), 'ganz': True, 'saum': '0a081a', 'saum_davor': '272267',
               'schmuck': ['a15cff', '7a3cdc', 'd9a8ff', '5a2a9e', '3a1a70', 'ffffff'], 'schatten': 46},
}
BOSS_L = 160                                           # Kantenlänge der Arbeitsleinwand


def stuecke(m):
    """Zusammenhängende Stücke (8er-Nachbarschaft) einer Maske als Listen von (y, x)."""
    offen = m.copy()
    aus = []
    for y, x in zip(*np.nonzero(m)):
        if not offen[y, x]:
            continue
        stapel, teil = [(y, x)], []
        offen[y, x] = False
        while stapel:
            q, r = stapel.pop()
            teil.append((q, r))
            for u in (-1, 0, 1):
                for w in (-1, 0, 1):
                    if 0 <= q + u < m.shape[0] and 0 <= r + w < m.shape[1] and offen[q + u, r + w]:
                        offen[q + u, r + w] = False
                        stapel.append((q + u, r + w))
        aus.append(teil)
    return aus


def inseln_putzen(a, klein):
    """Zusammenhängende Stücke unter `klein` Pixeln löschen."""
    o = a.copy()
    for teil in stuecke(a[..., 3] > 0):
        if len(teil) < klein:
            for q, r in teil:
                o[q, r] = 0
    return o


def boss_versatz(idle, leib, unten, grenze=4):
    """Lage des Körpers in jedem Idle-Bild gegenüber der Vorlage (dx, dy): beste Übereinstimmung der Körperfarben oberhalb von `unten`."""
    ys, xs = np.nonzero(leib[:unten, :, 3])
    f0 = leib[ys, xs, :3].astype(int)
    aus = []
    for f in idle:
        def guete(dx, dy):
            return (np.abs(f[ys + dy, xs + dx, :3].astype(int) - f0).sum(-1) < 12).sum()
        aus.append(max(((guete(dx, dy), -abs(dx) - abs(dy), dx, dy) for dy in range(-grenze, grenze + 1) for dx in range(-2, 3)))[2:])
    return aus


def boss_fluegel(fl, leib, rein, frei):
    """Flügel (ohne Körper) als zwei Hälften, um `rein` zur Mitte gerückt und bis `frei` Pixel neben die Mitte geschlossen, gerade Innenkante."""
    m = BOSS_L // 2
    innen = np.zeros((BOSS_L, 2), int)
    for y in range(BOSS_L):
        xs = np.nonzero(leib[y, :, 3])[0]
        innen[y] = (xs.min(), xs.max()) if len(xs) else (m, m)
    haelften = []
    for seite in (0, 1):
        h = fl.copy() if seite == 0 else spiegel(fl)
        h[:, m:] = 0
        o = leer(BOSS_L, BOSS_L)
        for y in range(BOSS_L):
            xs = np.nonzero(h[y, :, 3])[0]
            if not len(xs):
                continue
            rand = innen[y, 0] if seite == 0 else BOSS_L - 1 - innen[y, 1]
            ziel = xs + rein
            gut = ziel < m - frei
            o[y, ziel[gut]] = h[y, xs[gut]]
            if rand < m and xs.max() >= rand - 2:      # endete am Körper: bis neben die Mitte fortsetzen und mit Umriss schließen
                e = m - frei - 1
                if ziel.max() < e:
                    o[y, ziel.max():e] = h[y, xs.max()]
                o[y, e] = h[y, xs.min()]
        haelften.append(o if seite == 0 else spiegel(o))
    return haelften


def wurzelfluegel(fl, leib, rein, frei, ya, ueber, unter, oben, ton, ganz=False):
    """Originalflügel, die am Körper festgewachsen aussehen. Drei Dinge: (1) `oben`: In der Idle gleiten die Flügel gegen den Körper; jedes Bild
    wird so verschoben, dass ihr oberster Punkt (oder ihre Oberkante in der angegebenen Spalte) in dieser Zeile bleibt (None = lassen). (2) Sie wachsen aus einem festen Punkt am Schulterblatt
    (Zeile ya, `frei` Spalten neben der Mitte); die Innenkante läuft von dort im Bogen nach außen. (3) Was der Körper im Original verdeckt,
    wird mit dem Gefieder daneben gefüllt; die Kante ist `ton` statt eines harten schwarzen Strichs. `ganz`: nichts abschneiden, nur bis zur
    Wurzel ergänzen, rechts wie links (Mirjams kleine Flügel)."""
    m = BOSS_L // 2
    haelften = []
    for seite in (0, 1):
        if ganz and seite == 1:                        # rechts verdeckt ihr erhobener Arm den Flügel: Spiegelbild des linken
            haelften.append(spiegel(haelften[0]))
            break
        h = fl.copy() if seite == 0 else spiegel(fl)
        b = leib if seite == 0 else spiegel(leib)
        h[:, m:] = 0
        o = leer(BOSS_L, BOSS_L)
        ys = np.nonzero(h[..., 3].any(1))[0]
        if not len(ys):
            haelften.append(o)
            continue
        if isinstance(oben, tuple):
            dy = oben[0] - int(np.nonzero(h[:, m - oben[1], 3])[0].min())
        else:
            dy = 0 if oben is None else oben - int(ys.min())
        letzte = None
        for y in range(int(ys.min()) + dy, max(int(ys.max()) + dy, ya + 3) + 1):
            weit = abs(y - ya)
            kante = m - 1 - frei - int(round((ueber if y < ya else unter) * weit ** 1.12))
            x = np.nonzero(h[y - dy, :, 3])[0]
            if not len(x):
                if weit <= 4 and letzte is not None:   # zwischen zwei Lappen: die Wurzel hält sie zusammen
                    o[y, kante - 1:kante + 1] = letzte
                    o[y, kante] = (*rgb(ton), 255)
                continue
            rand = np.nonzero(b[y - dy, :, 3])[0]
            am_koerper = ganz or weit <= 4 or (len(rand) and x.max() >= rand.min() - 2)
            ende = kante if am_koerper else min(kante, x.max() + rein)
            if ganz:
                ende = max(x.max() + rein, kante if am_koerper else 0)
            letzte = h[y - dy, x.min()]
            for q in range(x.min(), ende - rein + 1):
                if h[y - dy, q, 3]:
                    letzte = h[y - dy, q]
                elif q > x.max():                      # verdeckter Teil: Gefieder spiegeln
                    s = max(x.min() + 1, 2 * x.max() - q)
                    if h[y - dy, s, 3] and h[y - dy, s, :3].sum() > rgb(ton)[0] * 3:
                        letzte = h[y - dy, s]
                o[y, q + rein] = letzte
            if (ende == kante and kante >= x.min() + rein) or ganz:
                o[y, ende] = (*rgb(ton), 255)
        haelften.append(o if seite == 0 else spiegel(o))
    return haelften


def gefieder(fl):
    """Mirjams Flügel bekommen Federn: versetzte Reihen kleiner Bögen auf den dunklen Flächen, unten heller Saum, oben Licht. Nur ihre eigenen
    Blautöne; hellere Pixel des Originals bleiben. Das Muster wandert außen mit dem Flügelschlag mit, an der Wurzel steht es still."""
    o = fl.copy()
    dunkel = farbmaske(fl, ['0a081a', '0f0d28', '0c0b20'])
    halb = BOSS_L // 2
    ys, xs = np.nonzero(fl[..., 3])
    if not len(ys):
        return o
    innen, aussen = (xs.max(), xs.min()) if xs.mean() < halb else (xs.min(), xs.max())
    oben = int(ys.min())
    for y, x in zip(*np.nonzero(dunkel)):
        d = abs(int(x) - innen)
        if d == 0 or not (fl[y - 1, x, 3] and fl[y + 1, x, 3]):
            continue                                   # Kante bleibt dunkel
        hub = int(round((oben - 62) * min(1, d / max(1, abs(aussen - innen)))))
        reihe, z = divmod(int(y) - hub + d // 3, 4)
        s = (d + 2 * (reihe % 2)) % 4
        if (z == 3 and s in (1, 2)) or (z == 2 and s in (0, 3)):
            o[y, x] = (*rgb('272267' if z == 3 else '16133a'), 255)
    return o


def mini_fluegel():
    """Minis Flügelfächer, acht Bilder: drei kleine Katzenflügel (Idle der Cute Cat, samt Wurzel) übereinander am Rücken, jeder schlägt ein Bild
    später als der über ihm. Die Wurzeln bewegen sich nicht."""
    idle = sheet('creature', 'cute-cat')
    klein = [originalfluegel(idle[k], KATZE_FL, 14, (12, 12), (20, 12))[0] for k in SCHLAG8]
    aus = []
    for p in range(8):
        o = leer(64, 64)
        for dx, dy, spaeter in ((2, 5, 2), (0, 0, 1), (-2, -5, 0)):
            leg(o, klein[(p - spaeter) % 8], 8 + dx, dy)
        aus.append(o)
    return aus


# je Ansicht (Flügel hinter der Figur, Flügel davor) als (Bildseite, welcher Flügel, dx, dy, fern?): 'R' = ihr rechter, 'L' = ihr linker
BOSS_LAGE = {
    'sw': ([('l', 'R', 3, 0, 0), ('r', 'L', 1, 0, 0)], []),
    'se': ([('l', 'R', -1, 0, 0), ('r', 'L', -3, 0, 0)], []),
    'w': ([('r', 'R', -1, -3, 1)], [('r', 'L', 0, 0, 0)]),
    'e': ([('l', 'L', 1, -3, 1)], [('l', 'R', 0, 0, 0)]),
    'nw': ([('r', 'R', 1, -1, 0)], [('l', 'L', 3, 1, 0)]),
    'ne': ([('l', 'L', -1, -1, 0)], [('r', 'R', -3, 1, 0)]),
    'n': ([], [('l', 'L', 0, 0, 0), ('r', 'R', 0, 0, 0)]),
}
# Wurzelspalten der eigenen Flügel im 64er-Feld: (hinter der Figur, davor) als (Bildseite, Spalte, dy, fern?)
BOSS_WURZEL = {
    'sw': ([('l', 30, 0, 0), ('r', 35, 0, 0)], []),
    'se': ([('l', 28, 0, 0), ('r', 33, 0, 0)], []),
    'w': ([('r', 33, -1, 1)], [('r', 35, 0, 0)]),
    'e': ([('l', 30, -1, 1)], [('l', 28, 0, 0)]),
    'nw': ([('r', 34, 0, 0)], [('l', 32, 1, 0)]),
    'ne': ([('l', 29, 0, 0)], [('r', 31, 1, 0)]),
    'n': ([], [('l', 30, 0, 0), ('r', 33, 0, 0)]),
}
# Minis Lachen (offener Mund in einigen Idle-Bildern): Zähne und Rachen je Ansicht im 64er-Feld
MINI_MUND = {'sw': ([28, 29, 30], [29, 30]), 'se': ([32, 33, 34], [33, 34]), 'w': ([27, 28], [27, 28]), 'e': ([35, 36], [35, 36])}


# Megus winkender Arm (ihr rechter): je Ansicht (dx, gespiegelt?, vor der Figur?), Spalten im 64er-Feld; gelöst aus der Idle
MEGU_ARM = {'sw': (-1, False, True), 'se': (2, False, True), 'e': (1, False, True), 'w': (2, True, False), 'n': (2, True, False),
            'ne': (2, True, True), 'nw': (2, True, False)}


def boss_roh(name, blatt, mitte, kopf=34):
    """Idle-Bilder auf der Arbeitsleinwand, Körper je Ansicht, Versatz je Bild, Lage des 64er-Felds und Farben der Figur."""
    roh = sheet('hero', blatt)
    h, w = roh[0].shape[:2]
    x0, y0 = (BOSS_L - w) // 2, (BOSS_L - h) // 2
    kx, ky = x0 + mitte[0] - 31, y0 + mitte[1] - 32
    farben = sorted({'%02x%02x%02x' % tuple(p) for f in roh[::4] for p in f[f[..., 3] > 0][:, :3]})
    idle = []
    for f in roh:
        f = f.copy()
        f[f[..., 3] < 128] = 0                         # halbdurchsichtige Funken: hier ganz oder gar nicht
        f[f[..., 3] > 0, 3] = 255
        o = leer(BOSS_L, BOSS_L)
        leg(o, f, x0, y0)
        idle.append(o)
    leib = {}
    for v, a in koerper('boss_' + name, BOSS_SEITEN).items():
        leib[v] = leer(BOSS_L, BOSS_L)
        leg(leib[v], a, kx, ky)
    return idle, leib, boss_versatz(idle, leib['s'], ky + kopf), kx, ky, farben


def blitzebene(f, vorlage, farben, kasten, kx, ky):
    """Pixel im Kasten, die gerade aufblitzen: in einer der Farben und anders als der ruhende Körper."""
    m = farbmaske(f, farben) & (np.abs(f.astype(int) - vorlage).sum(-1) > 12)
    k = np.zeros_like(m)
    k[ky + kasten[1]:ky + kasten[3], kx + kasten[0]:kx + kasten[2]] = True
    return nur(f, m & k)


def boss(name, ziel=None, mit_schmuck=True):
    B = BOSS[name]
    idle, leib, versatz, kx, ky, farben = boss_roh(name, B['blatt'], B['mitte'])
    sx = BOSS_L // 2 - 1 - (kx + 31)                   # so weit liegt die Körpermitte neben der Bildmitte
    an = {v: [] for v in BOSS_SEITEN}
    lage = dict(B['blitz'][2]) if 'blitz' in B else {}
    eigen = {v: mini_fluegel() for v in BOSS_SEITEN} if 'fluegel' in B else None
    for k, (f, (dx, dy)) in enumerate(zip(idle, versatz)):
        ruhig = np.roll(f, (-dy, -dx), (0, 1))
        if 'schatten' in B:                            # Bodenschatten der Idle: im Flug gibt es keinen
            ruhig[ky + B['schatten']:] = 0
            f = np.roll(ruhig, (dy, dx), (0, 1))
        an['s'].append(f)
        zier = nur(ruhig, farbmaske(ruhig, B['schmuck']) & (leib['s'][..., 3] == 0)) if 'schmuck' in B else leer(BOSS_L, BOSS_L)
        if B.get('funken'):
            teile = stuecke(ruhig[..., 3] > 0)
            gross = max(map(len, teile))
            for teil in teile:
                if len(teil) < gross:
                    for q, r in teil:
                        zier[q, r] = ruhig[q, r]
        blitz = blitzebene(ruhig, leib['s'], *B['blitz'][:2], kx, ky) if 'blitz' in B else None
        fl = ruhig.copy()
        fl[(leib['s'][..., 3] > 0) | (zier[..., 3] > 0)] = 0
        if blitz is not None:
            fl[blitz[..., 3] > 0] = 0
        fl = np.roll(inseln_putzen(fl, 12), sx, 1)     # Flügel um die Körpermitte zerlegen: dafür liegt der Körper kurz in der Bildmitte
        mitte = np.roll(leib['s'], sx, 1)
        bild = {}
        for ebene, rein, frei in () if eigen else (('hinten', B['hinten'], 2), ('davor', B['rein'], B.get('frei', 2))):
            if 'saum' in B:
                a = B['wurzel']
                li, re = wurzelfluegel(fl, mitte, rein, a[0] if ebene == 'davor' else 1, ky + a[1], a[2], a[3], (ky + a[4][0], a[4][1]) if isinstance(a[4], tuple) else a[4] and ky + a[4],
                                       B.get('saum_davor', B['saum']) if ebene == 'davor' else B['saum'], 'ganz' in B)
            else:
                li, re = boss_fluegel(fl, mitte, rein, frei)
            if 'ganz' in B:
                li, re = gefieder(li), gefieder(re)
            bild.update({(ebene, 'l', 'R'): li, (ebene, 'r', 'L'): re, (ebene, 'r', 'R'): spiegel(li), (ebene, 'l', 'L'): spiegel(re)})
        if name == 'megu':
            arm = nur(ruhig, farbmaske(ruhig, ['311800', 'f6be9e', 'f5ce88']))
            arm[:ky + 30] = 0
            arm[ky + 37:] = 0
            arm[:, :kx + 20] = 0
            arm[:, kx + 28:] = 0
        lacht = name == 'mini' and tuple(ruhig[ky + 33, kx + 31, :3]) == rgb('7a0a10')
        for v, (hinten, davor) in (BOSS_WURZEL if eigen else BOSS_LAGE).items():
            o = leer(BOSS_L, BOSS_L)
            for ebene, liste in (('hinten', hinten), ('davor', davor)):
                if eigen:
                    for seite, spalte, ay, fern in liste:
                        q = eigen[v][k * 8 * B['schlaege'] // len(idle) % 8]
                        if fern:
                            q = q.copy()
                            q[..., :3] = (q[..., :3] * .8).astype(np.uint8)
                            q = farbtreu(q, farben, False)
                        links = seite == 'l'
                        if ebene == 'davor' or v in ('nw', 'ne'):
                            spalte += B.get('aussen', 0) * (-1 if links else 1)
                        leg(o, q if links else spiegel(q), kx + spalte - (40 if links else 23), ky + B['fluegel'] - 32 + ay)
                    liste = ()
                for seite, wer, ax, ay, fern in liste:
                    q = bild[('davor' if v in 'we' else ebene, seite, wer)]
                    if v in ('nw', 'ne') and ebene == 'davor':
                        ax -= B.get('schraeg', 0) * (1 if v == 'nw' else -1)
                    if v in 'we' and fern and not B.get('fern', True):
                        continue                       # der ferne Flügel läge deckungsgleich dahinter
                    if v in 'we':
                        ax += B['ab'] * (1 if v == 'w' else -1)
                        if fern and 'wurzel' in B:
                            ay = -1                    # beide Wurzeln sitzen am selben Rücken
                    if fern:                           # ferner Flügel: dunkler, aber nur in Farben der Figur
                        q = q.copy()
                        q[..., :3] = (q[..., :3] * .8).astype(np.uint8)
                        q = farbtreu(q, farben, False)
                    leg(o, np.roll(q, (ay, ax - sx), (0, 1)), 0, 0)
                if ebene == 'hinten':
                    if name == 'megu':
                        ax, sp, vor = MEGU_ARM[v]
                        winkt = np.roll(arm if not sp else np.roll(spiegel(arm), 2 * kx + 64 - BOSS_L, 1), ax, 1)
                        if not vor:
                            leg(o, winkt, 0, 0)
                    leg(o, leib[v], 0, 0)
                    if 'arm' in B and v == 'ne':       # der ferne Flügel liegt über dem gehobenen Arm, aber hinter Kopf und Rücken
                        x1, y0, y1 = B['arm']
                        arm = leib[v][ky + y0:ky + y1, kx:kx + x1, 3] > 0
                        fern_l = np.roll(bild[('hinten', 'l', 'L')], (-1, -1 - sx), (0, 1))[ky + y0:ky + y1, kx:kx + x1]
                        m = arm & (fern_l[..., 3] > 0)
                        o[ky + y0:ky + y1, kx:kx + x1][m] = fern_l[m]
                    if name == 'megu' and vor:
                        leg(o, winkt, 0, 0)
                    if lacht and v in MINI_MUND:
                        for zeile, (sp, c) in enumerate(zip(MINI_MUND[v], ('ffffff', '7a0a10'))):
                            for x in sp:
                                o[ky + 32 + zeile, kx + x] = (*rgb(c), 255)
                    if blitz is not None and v in lage:
                        leg(o, np.roll(blitz, (lage[v][1], lage[v][0]), (0, 1)), 0, 0)
            if 'ganz' in B:                            # schmale Lücken zwischen Flügel und Figur schließen
                nacht = farbmaske(o, ['0a081a', '16133a', '272267', '0f0d28', '0c0b20'])
                for y in range(ky + 18, ky + 41):
                    xs = np.nonzero(o[y, :, 3])[0]
                    for a, b in zip(xs[:-1], xs[1:]):
                        if 1 < b - a <= 5 and (nacht[y, a] or nacht[y, b]):
                            o[y, a + 1:b] = (*rgb('0a081a'), 255)
            if name == 'mini' and v in ('nw', 'n', 'ne'):   # die Katzenohren stehen vor den Flügeln
                ohren = leib[v].copy()
                ohren[ky + 23:] = 0
                leg(o, ohren, 0, 0)
            if mit_schmuck:
                leg(o, zier, 0, 0)
            an[v].append(np.roll(o, (dy, dx), (0, 1)))
    d = json.load(open(os.path.join(ROOT, 'data', 'hero-animations', B['blatt'] + '.json'), encoding='utf-8'))
    richtungen(ziel or name + '-flug', an, d['frameMs'], {'hero': d['hero']})


# Monia besteht aus Einzelteilen: Körper je Ansicht, Zopf und Beine (schwingen), Jetpack samt Flammen aus der Idle (sitzt STARR am Rücken).
# Das Funkeln am Auge ist auf Wunsch des Spielgestalters (31.12.2026) aus allen Bildern entfernt, auch von vorn. Zopf je Ansicht: (Spalte am Haargummi, Richtung nach außen, unterste Zeile); Beine: 'orig' = die der Idle (dx, gespiegelt?).
MONIA_ZOPF = {'s': (35, 1, 27), 'sw': (37, 1, 27), 'w': (37, 1, 27), 'nw': (38, 1, 27), 'n': (28, -1, 25), 'ne': (26, -1, 27), 'e': (26, -1, 27), 'se': (29, -1, 24)}
# Zwinkern (Bilder 20–24 der Idle, ihr linkes Auge): je Ansicht die zwei Augenspalten und die Zeile des Lids; nach rechts sieht man dieses Auge nicht
MONIA_ZWINKERT = {'sw': ((31, 32), 28), 'se': ((35, 36), 28), 'w': ((29, 28), 29)}
MONIA_BEINE = {'sw': (0, False), 'se': (2, False), 'nw': (1, False), 'n': (-1, True), 'ne': (-1, True)}
MONIA_FEUER = ['ca2c29', 'f47b22', 'f6e70e', 'f7f5b8', 'ffa5a5']
MONIA_RUECKEN = raster('''
.KKKKKK.
KHHGGGDK
KHGKKGDK
KGGDDDDK
.KKKKKK.''', {'K': '000200', 'G': '40413f', 'H': '5c5e5b', 'D': '1f201e'})   # der eigentliche Rucksack
# Jetpack je Ansicht: (Seite, dx, dy, vor dem Körper?, fern?); 'r' = Rückenteil
MONIA_PACK = {
    'sw': [('l', 4, -1, 0, 0), ('r', -1, 1, 0, 0)],
    'se': [('r', -4, -1, 0, 0), ('l', 3, 1, 0, 0)],
    'w': [('r', -4, -2, 0, 1), ('P', 36, 32, 0, 0), ('r', -1, 0, 1, 0)],
    'e': [('l', 4, -2, 0, 1), ('P', 18, 32, 0, 0), ('l', 1, 0, 1, 0)],
    'nw': [('r', -1, -2, 1, 0), ('l', 0, 0, 1, 0), ('P', 29, 33, 1, 0)],
    'ne': [('l', 1, -2, 1, 0), ('r', 0, 0, 1, 0), ('P', 28, 33, 1, 0)],
    'n': [('l', 0, 0, 1, 0), ('r', 0, 0, 1, 0), ('P', 28, 33, 1, 0)],
}


def monia_boss():
    idle, leib, versatz, kx, ky, farben = boss_roh('monia', 'cool-rescuer-monia', (18, 18), 28)
    n = len(idle)

    def zopf(a, v, k):                                 # Spalten hinter dem Haargummi heben und senken sich, außen mehr: drei Schläge je Schleife
        x0, r, unten = MONIA_ZOPF[v]
        hand = leer(BOSS_L, BOSS_L)
        if v == 'ne':                                  # der salutierende Arm liegt hinter dem Kopf und schwingt nicht mit dem Zopf
            m = farbmaske(a, ['311800', 'f5ce88', 'f7bc97', '40413f', '4d4f4c', '000200'])
            m[ky + 30:] = False
            m[:, kx + 26:] = False
            hand = nur(a, m)
            for y in range(ky + 25, ky + 30):          # Haarschatten dahinter: hebt sich der Zopf, blitzt kein Hintergrund durch
                for x in range(kx + 24, kx + 27):
                    if not hand[y, x, 3]:
                        hand[y, x] = (*rgb('001a33'), 255)
            a = a.copy()
            a[m] = 0
        o = a.copy()
        for d in range(0, 9):
            x = kx + x0 + r * d
            hub = int(round(1.5 * min(1, (d + 1) / 3) * math.sin(2 * math.pi * 3 * k / n - d * .5)))
            if hub:
                sp = a[ky + 12:ky + unten + 1, x].copy()
                o[ky + 12:ky + unten + 1, x] = 0
                for y in range(len(sp)):
                    if sp[y, 3]:
                        o[ky + 12 + y + hub, x] = sp[y]
        leg(hand, o, 0, 0)
        for _ in range(2):                             # wo der schwingende Zopf vom Kopf abreißt, das Haar schließen
            haar = farbmaske(hand, ['001a33', '003667', '002e5a', '014483', '083d76', '002546', '1e39ff', '7e92ff'])
            for y in range(ky + 14, ky + 30):
                for x in range(kx + 18, kx + 46):
                    if not hand[y, x, 3] and ((haar[y, x - 2:x].any() and haar[y, x + 1:x + 3].any()) or (haar[y - 2:y, x].any() and haar[y + 1:y + 3, x].any())):
                        hand[y, x] = (*rgb('001a33'), 255)
        return hand
    an = {v: [] for v in BOSS_SEITEN}
    for k, (f, (dx, dy)) in enumerate(zip(idle, versatz)):
        ruhig = np.roll(f, (-dy, -dx), (0, 1))
        blitz = blitzebene(ruhig, leib['s'], ['ffffff', 'b4f6ff'], (30, 18, 46, 36), kx, ky)
        ohne = ruhig.copy()
        weg = blitz[..., 3] > 0                        # unter dem Funkeln liegt der ruhende Körper
        ohne[weg] = leib['s'][weg]
        pack = {}
        for s, (a, b) in (('l', (0, 25)), ('r', (36, 64))):   # je Seite Ausleger und Flamme
            m = (farbmaske(ohne, MONIA_FEUER + ['000200', '383937', '1f201e'])) & (leib['s'][..., 3] == 0)
            m[:, :kx + a] = False
            m[:, kx + b:] = False
            pack[s] = nur(ohne, m)
        orig = ohne.copy()                             # Beine der Idle
        orig[:ky + 39] = 0
        orig[:, :kx + 25] = 0
        orig[:, kx + 36:] = 0
        orig[farbmaske(orig, MONIA_FEUER)] = 0
        vorn = zopf(ohne, 's', k)
        an['s'].append(np.roll(vorn, (dy, dx), (0, 1)))
        for v in BOSS_SEITEN[1:]:
            fig = zopf(leib[v], v, k)
            if v in MONIA_ZWINKERT and tuple(ruhig[ky + 29, kx + 32, :3]) == (0, 0, 0):
                sp, y = MONIA_ZWINKERT[v]
                for x, c in zip(sp, ('000000', '1c1c1c')):
                    fig[ky + y, kx + x] = (*rgb('f7bc97'), 255)
                    fig[ky + y + 1, kx + x] = (*rgb(c), 255)
            if v in MONIA_BEINE:
                hand = farbmaske(fig, ['311800', 'fce7d6', 'f5ce88', 'f8bc77'])
                hand[:ky + 38] = False
                hand[ky + 41:] = False
                hand = nur(fig, hand)
                fig[ky + 39:] = 0
                ax, sp = MONIA_BEINE[v]
                b = orig if not sp else np.roll(spiegel(orig), 2 * kx + 64 - BOSS_L, 1)
                leg(fig, np.roll(b, ax, 1), 0, 0)
                leg(fig, hand, 0, 0)
            else:                                      # geschlossene Beine pendeln
                b = fig.copy()
                fig[ky + 40:] = 0
                for y in range(40, 47):
                    s = int(round(1.7 * (y - 39) / 5 * math.sin(2 * math.pi * 2 * k / n - .9)))
                    leg(fig, np.roll(b[ky + y:ky + y + 1], s, 1), 0, ky + y)
            o = leer(BOSS_L, BOSS_L)
            for davor in (0, 1):
                for s, ax, ay, vor, fern in MONIA_PACK[v]:
                    if vor != davor:
                        continue
                    if s == 'P':
                        leg(o, MONIA_RUECKEN, kx + ax, ky + ay)
                        continue
                    q = pack[s]
                    if v in ('n', 'nw', 'ne'):         # von hinten: linkes Bildteil ist ihr linkes Triebwerk
                        q = np.roll(spiegel(pack['r' if s == 'l' else 'l']), 2 * kx + 64 - BOSS_L, 1)
                        # Aufbau wie auf ihrer Karte (Spielgestalter 31.12.2026): Rucksack am Rücken, von seinen oberen Ecken je eine
                        # schräge Strebe hinauf zur waagerechten Düse. Die Düse ist die der Idle, die Strebe wird bis zum Rucksack gezogen.
                        re = 1 if s == 'l' else -1
                        x = kx + (25 if s == 'l' else 40)
                        m = farbmaske(q, ['000200', '383937', '1f201e'])
                        m[:, :x] &= s == 'r'
                        m[:, x + 1:] &= s == 'l'
                        m[:, x] = q[:, x, 3] > 0
                        q[m] = 0
                        innen = np.arange(BOSS_L)[None, :] * re >= x * re
                        q[innen & farbmaske(q, MONIA_FEUER)] = 0       # Flamme nur unter der Düse, nicht an der Strebe
                        px, py = next((kx + a, ky + b) for w, a, b, _, _ in MONIA_PACK[v] if w == 'P')
                        ziel = (px if s == 'l' else px + 7) - ax
                        q[ky + 31, x] = (*rgb('000200'), 255)
                        strebe = []
                        y = ky + 32
                        while (ziel - x) * re >= 0:
                            strebe.append((x, min(y, py + 1 - ay)))
                            x += re
                            y += 1
                        for x, y in strebe:
                            q[y, x + re] = q[y + 1, x] = q[y - 1, x] = (*rgb('000200'), 255)
                        for x, y in strebe:
                            q[y, x] = (*rgb('383937'), 255)
                    if fern:
                        q = q.copy()
                        q[..., :3] = (q[..., :3] * .8).astype(np.uint8)
                        q = farbtreu(q, farben, False)
                    leg(o, np.roll(q, (ay, ax), (0, 1)), 0, 0)
                if not davor:
                    leg(o, fig, 0, 0)
            an[v].append(np.roll(o, (dy, dx), (0, 1)))
    richtungen('monia-flug', an, 70, {'hero': 'Cool Rescuer Monia'})


def bosse():
    for n in BOSS:
        if len(sys.argv) < 3 or n in sys.argv[2:]:
            boss(n)
    if len(sys.argv) < 3 or 'helferin' in sys.argv[2:]:
        boss('monami', 'monami-helfer', False)         # als Helferin ohne Fragezeichen
    if len(sys.argv) < 3 or 'monia' in sys.argv[2:]:
        monia_boss()


# ── MOE Bomb ──────────────────────────────────────────────────────────
def bombe():
    """Das Original aus MotiveMoe (Ebene „MOE Bomb“): Herz mit M, Lunte und Funke, unverändert. Nur der Funke an der Lunte flackert:
    vier Stellungen aus seinen zwei Originalfarben (Bild 0 = Original)."""
    a = quelle('moe-bomb_L376')[3:20, 0:16].copy()
    gelb, hell = (*rgb('ffff00'), 255), (*rgb('ffffcb'), 255)
    ohne = a.copy()
    ohne[farbmaske(a, ['ffff00', 'ffffcb'])] = 0
    FUNKEN = [None,
              {(1, 1): gelb, (2, 2): hell, (2, 3): hell, (1, 3): gelb, (3, 3): gelb, (0, 2): gelb},
              {(2, 2): hell, (2, 3): hell, (1, 3): gelb},
              {(2, 0): gelb, (2, 2): hell, (1, 2): hell, (2, 3): hell, (0, 1): gelb, (0, 4): gelb, (3, 4): gelb, (1, 3): gelb}]
    fr = []
    for k in (0, 1, 2, 1, 0, 3):
        if FUNKEN[k] is None:
            fr.append(a)
            continue
        o = ohne.copy()
        for (x, y), c in FUNKEN[k].items():
            if o[y, x, 3] == 0:
                o[y, x] = c
        fr.append(o)
    speichern('moe-bomb', [('ruht', fr)], 90, {'artifact': 'MOE Bomb'})


if __name__ == '__main__':
    ALLE = [katzen, hunde, hasen, voegel, phoenix, monia, molinda, bosse, bombe]
    for f in ALLE:
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]:
            f()
