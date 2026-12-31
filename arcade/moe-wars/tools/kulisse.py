# -*- coding: utf-8 -*-
"""MOE Wars: Kulisse backen – Meer mit Inseln tief unten, Wolken, fliegende Inseln, je in den Fassungen `tag` (blauer Himmel) und `pink` (Marys Himmel).

    python3 arcade/moe-wars/tools/kulisse.py [erde wolken inseln]        → arcade/moe-wars/sprites/{erde,wolken-*,inseln-*}.png + wolken.json, inseln.json

Vorlagen in `quellen/kulisse/`. **Fliegende Inseln = Originale des Spielgestalters** (Ebenen aus MotiveMoe.xcf: „Ebene #168“ Tarleinns Insel, „Hausinsel“,
„Relic-Insel“, „Kleine Insel“, „Ebene #37“, „Ebene #30“, Laub „Robird #3“); generierte Inseln passten nicht zu seinem Stil (31.12.2026: zu glatt, zu
detailliert, schwarze Konturen). Der Rest ist PixelLab /create-image-pixen: Landmassen 640×400 („aerial view from very high altitude straight
down onto <Motiv>, open deep blue sea … along all image borders“), Wolken („hand painted anime summer sky style, irregular billowing masses …“).
Hier werden sie nur zusammengesetzt und auf die Spielpalette gebracht: alle Übergänge im Bayer-Raster, keine Halbtransparenz.
"""
import os
import sys

import numpy as np
from PIL import Image

from umwelt import B4, HIER, gitter, h, meta, png, raste, teile, verlauf

Q = os.path.join(HIER, 'quellen', 'kulisse')
SUCHE = {'tag': '0351c9', 'pink': 'f8b4df'}          # Himmel- bzw. Meerfarbe, in die alles Ferne verschwimmt


def lies(name):
    a = np.array(Image.open(os.path.join(Q, name + '.png')).convert('RGBA')).astype(int)
    a[..., 3] = (a[..., 3] > 127) * 255
    a[a[..., 3] == 0] = 0
    return a


def zuschnitt(a):
    y, x = np.nonzero(a[..., 3])
    return a[y.min():y.max() + 1, x.min():x.max() + 1]


def hell(c):
    return (c[..., :3] @ np.array([.3, .59, .11])) / 255


def halb(a):
    """Halbe Größe: Mittel je 2×2 (danach wird auf Dunsttöne gerastet)"""
    a = np.pad(a, ((0, a.shape[0] % 2), (0, a.shape[1] % 2), (0, 0)))
    v = a.reshape(a.shape[0] // 2, 2, a.shape[1] // 2, 2, 4).swapaxes(1, 2).reshape(a.shape[0] // 2, a.shape[1] // 2, 4, 4)
    n = (v[..., 3] > 0).sum(-1)
    o = np.zeros(v.shape[:2] + (4,), int)
    o[..., :3] = v[..., :3].sum(2) // np.maximum(n, 1)[..., None]
    o[..., 3] = (n >= 2) * 255
    o[n < 2] = 0
    return o


def packen(bilder, W):
    teil, x, y, zeile = [], 0, 0, 0
    for b in bilder:
        if x + b.shape[1] > W:
            x, y, zeile = 0, y + zeile + 2, 0
        teil.append([x, y, b.shape[1], b.shape[0]])
        x += b.shape[1] + 2
        zeile = max(zeile, b.shape[0])
    o = np.zeros((y + zeile, W, 4), np.uint8)
    for b, (x, y, w, hh) in zip(bilder, teil):
        o[y:y + hh, x:x + w] = b
    return o, teil


# ── Fliegende Inseln ──────────────────────────────────────────────────
# Reihenfolge = Variante im Spiel (Zahl = INSELN in js/spiel.js). Die ersten sechs sind die Originale des Spielgestalters, unverändert in seinen Farben;
# „wald“ und „hain“ sind aus deren Teilen gesetzt (16er-Raster seiner Wiese, seine Bäume und Büsche).
INSELN = ['tarleinn', 'haus', 'relikt', 'klein', 'rund_klein', 'rund_gross', 'wald', 'hain']
# ferne Inseln stehen im Dunst: Helligkeit → wenige Töne der Himmelsfarbe
DUNST = {'tag': ['1c4a9e', '2f539d', '3d6bc0', '4e77ca', '5a93d8', '89abdc', 'b4cff8'], 'pink': ['b48cd8', 'b48cd8', 'c4a0e6', 'd6b3f9', 'd9c0ec', 'f1e5fa', 'ffffff']}


def pflanzen():
    """Bäume und Büsche einzeln aus Tarleinns Insel: das Laub liegt als eigene Ebene vor, der Stamm sind die braunen Pixel darunter."""
    voll, laub = lies('insel_tarleinn'), lies('laub_tarleinn')
    r, g = voll[..., 0], voll[..., 1]
    o = {'baum': [], 'tanne': [], 'busch': []}
    for y, x, m in teile(laub[:165, :, 3] > 0):
        hh, w = m.shape
        art = 'baum' if w > 24 and hh > 22 else 'tanne' if w > 12 and hh > 22 else 'busch' if w > 11 and hh > 10 and m.mean() > .7 else None
        if not art:
            continue
        a = voll[y:y + hh + 7, x:x + w].copy()
        stamm = ((r > g + 14) & (r < 200) & (g > 34))[y:y + a.shape[0], x:x + w]
        stamm[:hh - 6] = False
        maske = np.zeros(a.shape[:2], bool)
        maske[:hh] = m
        maske |= stamm & (art != 'busch')
        a[~maske] = 0
        o[art].append(zuschnitt(a))
    return o


def setze(a, b, x, y):
    """b mit dem Fuß (Mitte unten) auf x, y"""
    hh, w = b.shape[:2]
    y0, x0 = y - hh, x - w // 2
    oben = max(0, -y0)
    z = a[y0 + oben:y, x0:x0 + w]
    m = b[oben:, :, 3] > 0
    z[m] = b[oben:][m]


def wald():
    """Die Relikt-Insel ohne Pflaster und Säulen (bis auf zwei), dafür mit Bäumen"""
    a = lies('insel_relikt')
    wiese = a[48:64, 16:32].copy()                     # eine Kachel seiner Wiese
    weg = np.zeros(a.shape[:2], bool)
    weg[32:112, 48:160] = True
    weg[112:128, 78:130] = True
    weg[16:32, 64:144] = True
    for x in (80, 112):                                # Säulen, die oben über den Rand ragen: Rand aus dem Nachbarfeld
        a[0:32, x:x + 16] = a[0:32, 96:112]
    weg[:48, 48:64] = weg[:48, 144:160] = False        # zwei Säulen bleiben stehen
    weg &= a[..., 3] > 0
    yy, xx = np.nonzero(weg)
    a[yy, xx] = wiese[yy % 16, xx % 16]
    return a


def inseln():
    P = pflanzen()
    bilder = {n: lies('insel_' + n) for n in INSELN[:6]}
    w = wald()
    for art, k, x, y in (('baum', 0, 104, 46), ('tanne', 0, 136, 58), ('baum', 1, 70, 82), ('baum', 2, 168, 80), ('tanne', 1, 96, 88), ('busch', 0, 124, 88), ('baum', 3, 116, 122), ('busch', 1, 78, 112), ('tanne', 0, 146, 106), ('busch', 0, 40, 62)):
        setze(w, P[art][k % len(P[art])], x, y)
    bilder['wald'] = w
    h_ = lies('insel_klein')[:, ::-1]
    for art, k, x, y in (('baum', 1, 74, 62), ('tanne', 1, 48, 78), ('busch', 0, 96, 74)):
        setze(h_, P[art][k % len(P[art])], x, y)
    bilder['hain'] = h_
    bilder = [zuschnitt(bilder[n]) for n in INSELN]
    o, teil = packen(bilder, 620)
    png('inseln-nah', o)
    klein, fern = packen([halb(b) for b in bilder], 330)          # weit weg: halb so groß und im Dunst
    voll = klein[..., 3] > 0
    for art in ('tag', 'pink'):
        q = klein.copy()
        k = klein.astype(int)
        gras, fels = k[..., 1] > k[..., 0] + 14, k[..., 0] > k[..., 2] + 22            # Wiese und Fels sind fast gleich hell: im Dunst auseinanderziehen
        l = np.where(gras, .46 + (hell(k) - .33) * 2.6, np.where(fels, (hell(k) - .1) * .95, .3 + (hell(k) - .3) * 1.5))
        f = verlauf(np.clip(l, 0, 1) * (len(DUNST[art]) - 1), farben(DUNST[art]), B4)
        q[voll, :3] = f[voll]
        png('inseln-fern-' + art, q)
    meta('inseln', {'teile': teil, 'fern': fern})


def farben(l):
    """nächste Palettenfarben"""
    c = raste(np.array([[[int(x[i:i + 2], 16) for i in (0, 2, 4)] for x in l]]))[0]
    return ['%02x%02x%02x' % tuple(x) for x in c]


# ── Meer und Land tief unten ──────────────────────────────────────────
LAND = [('gross', 450, 170), ('zwillinge', 175, 455), ('mond', 548, 592), ('runde_a', 60, 190), ('hafen', 660, 392)]      # Mitte x, y im 640×720-Endlosbild
AUSSCHNITT = {'runde_a': ('runde', 0, 160, 300, 400), 'runde_b': ('runde', 300, 0, 640, 330)}


def weite(m, n):
    """Abstand zur Maske in Pixeln (bis n), Achteck-Metrik"""
    d = np.where(m, 0, n)
    jetzt = m.copy()
    for k in range(1, n):
        z = jetzt.copy()
        z[1:] |= jetzt[:-1]; z[:-1] |= jetzt[1:]; z[:, 1:] |= jetzt[:, :-1]; z[:, :-1] |= jetzt[:, 1:]
        if k % 2:
            y = jetzt
            z[1:, 1:] |= y[:-1, :-1]; z[:-1, :-1] |= y[1:, 1:]; z[1:, :-1] |= y[:-1, 1:]; z[:-1, 1:] |= y[1:, :-1]
        d[z & ~jetzt] = k
        jetzt = z
    return d


def landmaske(c):
    """Alles, was vom Bildrand aus nicht über Wasserfarben erreichbar ist, ist Land (samt Seen, Flüssen und dunklen Felsen)"""
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    nass = (b > r + 12) & (g <= b + 20)
    alles = nass
    nass = weite(~nass, 4) > 2                        # nur breite Wasserflächen: durch dünne dunkle Konturen läuft nichts ins Land
    meer = np.zeros(nass.shape, bool)
    meer[[0, -1]], meer[:, [0, -1]] = nass[[0, -1]], nass[:, [0, -1]]
    while True:                                        # Flutfüllung vom Rand
        z = meer.copy()
        for _ in range(12):
            z[1:] |= z[:-1]; z[:-1] |= z[1:]; z[:, 1:] |= z[:, :-1]; z[:, :-1] |= z[:, 1:]
            z &= nass
        if (z == meer).all():
            break
        meer = z
    meer = (weite(meer, 5) < 4) & alles
    m = ~(weite(meer, 4) < 3)                          # dünne Gischtlinien im Meer gehören nicht zum Land …
    return weite(m, 4) < 3                             # … die Küste schon


def wellen(rng, H, W):
    """Wellenstriche aus dem Atoll-Bild, verstreut und endlos"""
    c = lies('land_atolle')[110:290, 150:430]
    l = hell(c)
    s = l > np.median(l) + .05
    o = np.zeros((H, W), bool)
    for y0 in range(0, H, 90):
        for x0 in range(0, W, 128):
            y, x = rng.integers(0, 90), rng.integers(0, 152)
            t = s[y:y + 90, x:x + 128]
            o[y0:y0 + 90, x0:x0 + 128] = t if rng.random() < .5 else t[:, ::-1]
    return o


def erde():
    H, W = 720, 640
    rng = np.random.default_rng(3)
    striche = wellen(rng, H, W)
    # je Bildpunkt: Farbe der Vorlage, Land?, Nähe zum Land 1..0
    bild, land, nah = np.zeros((H, W, 3), int), np.zeros((H, W), bool), np.zeros((H, W))
    for name, mx, my in LAND:
        q, x0, y0, x1, y1 = AUSSCHNITT.get(name, (name, 0, 0, 640, 400))
        c = lies('land_' + q)[y0:y1, x0:x1, :3]
        m = landmaske(c)
        d = weite(m, 60)
        ys, xs = np.nonzero(m)
        oy, ox = my - (ys.min() + ys.max()) // 2, mx - (xs.min() + xs.max()) // 2
        yy, xx = np.nonzero(d < 60)
        zy, zx = (yy + oy) % H, xx + ox
        ok = (zx >= 0) & (zx < W)
        yy, xx, zy, zx = yy[ok], xx[ok], zy[ok], zx[ok]
        n = np.clip(1 - (d[yy, xx] - 14) / 40, 0, 1)
        besser = n > nah[zy, zx]
        yy, xx, zy, zx, n = yy[besser], xx[besser], zy[besser], zx[besser], n[besser]
        bild[zy, zx], land[zy, zx], nah[zy, zx] = c[yy, xx], m[yy, xx], n
    l, wasserfarbe = hell(bild), (bild[..., 2] > bild[..., 0] + 25) & (bild[..., 1] <= bild[..., 2] + 20)
    gruen = (bild[..., 1] > bild[..., 0] + 6) & land
    for art in ('tag', 'pink'):
        him = h(SUCHE[art])
        meer = np.where(striche[..., None], h({'tag': '3866f0', 'pink': 'fae5eb'}[art]), him)
        flach = np.clip((l - .3) / .4, 0, 1) * np.clip(nah * 1.4, 0, 1)           # Untiefen: vom Meerton zum hellen Saum
        if art == 'tag':
            f = np.clip(np.round(bild * .54 + him * .36 + 14), 0, 255).astype(int)
            q = raste(f)
            wasser = verlauf(flach * 4, farben(['0351c9', '3866f0', '4580f6', '4e9bea', '89abdc']), B4)
        else:
            fl = np.clip((l - .1) * 1.9, 0, 1)
            q = np.where(gruen[..., None], verlauf(fl * 3, farben(['86d6b0', '9fe8c0', 'b3f9cf', 'dcfbe6']), B4), verlauf(fl * 4, farben(['d9a6b8', 'f0bfbc', 'ebdcc1', 'f7e0b5', 'fff8e8']), B4))
            wasser = verlauf(flach * 3, farben(['f8b4df', 'f3bad3', 'fae5eb', 'ffffff']), B4)
        q = np.where((land & ~(wasserfarbe & (l > .36)))[..., None], q, np.where((flach < .25)[..., None] & ~land[..., None], meer, wasser))
        png('erde-' + art, np.where((nah > 0)[..., None], q, meer))


# ── Wolken ────────────────────────────────────────────────────────────
WOLKEN = ['gross', 'lang', 'breit', 'schwer', 'turm', 'bauschig', 'klein']
WOLKENTON = {'nah-tag': ['4e82cb', '6f9fe0', '89abdc', 'a4c4f0', 'b4cff8', 'c6dcf5'], 'fern-tag': ['3866f0', '4580f6', '4e82cb', '6f9fe0', '89abdc'],
             'nah-pink': ['e0a5d0', 'f3bad3', 'f5cfe0', 'fae5eb', 'fdf0f4'], 'fern-pink': ['f3bad3', 'f5cfe0', 'fae5eb']}


def wolken():
    formen = []
    for n in WOLKEN:
        a = zuschnitt(lies('wolke_' + n))
        m = a[..., 3] > 0
        l = hell(a)
        u, o = np.percentile(l[m], (3, 92))
        l = np.clip((l - u) / (o - u), 0, 1)
        hh, w = m.shape
        yy, xx = np.mgrid[0:hh, 0:w]
        aus = np.minimum(np.minimum(xx, w - 1 - xx) / 14, (hh - 1 - yy) / 9)      # Seiten und Unterkante laufen im Raster aus
        formen.append((l, m & (aus + .06 > gitter(hh, w, B4))))
    for name, fb in WOLKENTON.items():
        fb = farben(fb)
        bilder = [np.dstack([verlauf(l * (len(fb) - 1), fb, B4) * m[..., None], m * 255]).astype(np.uint8) for l, m in formen]
        o, teil = packen(bilder, 560)
        png('wolken-' + name, o)
    meta('wolken', {'teile': teil})


if __name__ == '__main__':
    for f in sys.argv[1:] or ['erde', 'wolken', 'inseln']:
        {'erde': erde, 'wolken': wolken, 'inseln': inseln}[f]()
