# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Skins backen (Delusional Monia, Lightning-Fast Monia, Alien Invader Bartas, Beato the Golden Witch): sprites/<skin>-<bewegung>.png + .json.

    python3 arcade/the-pixel-cup/tools/skins.py [skin …]     (braucht PIL, numpy; kein PixelLab; nach figuren.py, das die Blätter der Originale backt)

REGEL (Spielgestalter 1.1.2027): Die Blätter sind dieselben wie beim Original, nur das Aussehen ist das des Skins. Darum kommen Bildauswahl, Zeiten, Düsen, Marken und
vor allem der UMRISS des Körpers immer aus figuren.py (`streifen`); hier wird nur neu eingefärbt und der Kopf getauscht (an genau die Stelle, an der figuren.py den
Originalkopf einsetzt: `_kopf`). Kein Pixel des Körpers liegt außerhalb des Umrisses der Vorlage.

* Köpfe: quellen/skins/<skin>-koepfe.png, von Hand gepixelt als Textraster in skinkoepfe.py (dort ändern, dann neu schreiben lassen), Zeilen neutral, Schrei, Augen zu; Spalten s sw w nw n ne e se. Von vorn der Kopf der Hero-Idle des Skins. Die Monias werden wie das
  Original nach rechts gespiegelt; Alien Bartas hat eigene rechte Ansichten, damit der Scouter auf seinem linken Auge bleibt.
* Kleider der Monias: quellen/skins/<skin>-<bewegung>.png (Zeilen s sw w nw n, Spalten = Bilder des Blatts): von PixelLab auf die fertigen Bilder der Originale übertragen
  (`uebertragen` in pixellab.py, ein Durchgang), hier auf den Umriss zurückgeschnitten. Der Jetpack bleibt Pixel für Pixel der des Originals.
* Alien Bartas braucht kein PixelLab: Sein Oberkörper ist der des Originals; `alien_koerper` macht aus der Hose die kurze schwarze Hose und nackte Beine.
* Beato the Golden Witch braucht auch keins: Hut und Gesicht sind die aus dem alten Sheet des Spielgestalters (`goldkopf`), das Kleid bekommt `goldkleid` in den Farben ihrer Hero-Idle.
  Ihre Flügel malt die Anzeige (beato-fluegel, `Bild.fluegel`); nur in der Idle von vorn sind sie wie im Original schon im Bild. Die Falterform ist dieselbe (kein eigenes Blatt).
* Mega-Warrior Karian und Ida the Fire Princess: ein Stempel aus einer einzigen Drehung (quellen/skins/<skin>-ansichten.png) auf dem umgefärbten Körper, Erklärung bei `megabild` und `prinzbild`.
* Farben: ausschließlich die der Hero-Idle des Skins aus Pixel Parties (`PAL`, `hero`). Nachbessern immer hier im Code, nicht mit PixelLab.
"""
import json
import os
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image

import figuren as F
from figuren import Z, SEITEN, REIHEN, ROOT, ZIEL, AUSWAHL, rgb, lab, ist, inseln

QS = os.path.join(F.HIER, 'quellen', 'skins')
SKINS = {'delusional-monia': 'monia', 'lightning-fast-monia': 'monia', 'alien-invader-bartas': 'bartas', 'beato-the-golden-witch': 'beato', 'mega-warrior-karian': 'karian', 'ida-the-fire-princess': 'ida', 'sett-dunking-on-you': 'sett'}
ANSICHTEN = ['s', 'sw', 'w', 'nw', 'n', 'ne', 'e', 'se']
RECHTS = {'sw': 'se', 'w': 'e', 'nw': 'ne'}
# Kleiderfarben, die im übertragenen Bild schwanken, auf die der Idle festgelegt (nur am Körper, nie am Kopf)
TAUSCH = {
    'delusional-monia': {'ff9797': 'f7cdb2', 'b17d22': 'f8bc77', 'dcb443': 'f8bc77', 'e9d051': 'f5ce88', 'a96939': 'f7bc97', '67533b': '362d42', '413704': '362d42', '7d6a6c': '443b50', '9a9290': 'ddd3d4', 'f2ffff': 'ddd3d4'},
    'lightning-fast-monia': {'413704': '4d3b36', '746543': '674e49', '604b22': '5f433a', '809fc0': '9a99ae', '90b7d1': '9fb2bc', 'f2ffff': 'faffff', 'fff7cc': 'f3cebf', 'eedaaf': 'f3cebf', 'd6b288': 'f7bc97', 'fffde0': 'ffffff', 'ff9797': '8e7c70', 'b6a496': '8e7c70'},
}


def hero(skin):
    return np.array(Image.open(os.path.join(ROOT, 'data', 'hero-animations', skin + '.png')).convert('RGBA'))


_lager = {}


def koepfe(skin):
    if skin not in _lager:
        _lager[skin] = np.array(Image.open(os.path.join(QS, skin + '-koepfe.png')).convert('RGBA'))
    return _lager[skin]


def kopf(skin, seite, ausdruck):
    r, c = ['', 'schrei', 'zu'].index(ausdruck), ANSICHTEN.index(seite)
    return koepfe(skin)[r * Z:(r + 1) * Z, c * Z:(c + 1) * Z]


def drehe(k, d, um):
    """Um dieselbe Mitte wie `drehkopf` den Originalkopf `um`."""
    if not d:
        return k
    ys, xs = np.nonzero(um[..., 3])
    cy, cx = (ys.min() + ys.max() + 1) // 2, (xs.min() + xs.max() + 1) // 2
    o = np.zeros_like(k)
    o[cy - 16:cy + 16, cx - 16:cx + 16] = np.rot90(k[cy - 16:cy + 16, cx - 16:cx + 16], d)
    return o


def nachbar(m):
    """Wie viele der vier Nachbarn gehören zu m?"""
    p = np.pad(m, 1).astype(int)
    return p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]


# ---- Alien Invader Bartas ---------------------------------------------------------------------------------------------------------------------------------
GURT = [rgb(h) for h in ('733900', '532900', '848400', 'ffff00', 'f6e70e', '261300', '311800')]


def abstand(start, feld):
    """Schritte (acht Richtungen) von start durch das Feld; 99 = nicht erreichbar."""
    weit, front, n = np.full(feld.shape, 99), start & feld, 0
    while front.any():
        weit[front] = n
        n += 1
        front = feld & (weit == 99) & F.dicker(front, 1)
    return weit


def alien_koerper(a, kopf_da, seite='s'):
    """Bartas' Hose → kurze schwarze Hose und nackte Beine, der Umriss bleibt. Gemessen wird der Abstand zum Gürtel in der Hose selbst, das stimmt in jeder Lage."""
    o, da = a.copy(), a[..., 3] > 0
    setze = lambda m, h: o.__setitem__(m, (*rgb(h), 255))
    dunkel, hose = da & (a[..., :3].max(-1) < 36), np.zeros_like(da)
    gurt = ist(a, GURT) & da
    p = np.pad(gurt, 1)                                # Bartas' Gürtel ist von der Seite und von hinten schwarz-braun gestreift: Die schwarzen Streifen gehören zum Gürtel, nicht zur Hose
    streif = dunkel & ~gurt & ((p[1:-1, :-2] & p[1:-1, 2:]) | (p[:-2, 1:-1] & p[2:, 1:-1]))
    gurt, dunkel = gurt | streif, dunkel & ~streif
    for i in inseln(dunkel):
        if i.sum() > 9 and (i[1:, 1:] & i[:-1, 1:] & i[1:, :-1] & i[:-1, :-1]).any():
            hose |= i
    innen = nachbar(da) == 4
    # Gürtel: nur die Zeile an der Hose bleibt braun, was darüber liegt (Bartas' breiter Gürtel, Schnalle) ist beim Alien Bauch
    hoch = abstand(gurt & F.dicker(hose, 1), gurt)
    schnalle = ist(a, [rgb('ffff00'), rgb('f6e70e'), rgb('848400')])
    setze(gurt & (hoch == 0), '532900')
    setze(schnalle & (hoch > 0), 'f6bd7b')
    setze(gurt & ~schnalle & (hoch > 0) & (hoch < 4) & innen & ((nachbar(gurt) > 1) | streif | F.dicker(streif, 1)), 'f6bd7b')
    setze(gurt & (hoch > 0) & (hoch < 4) & ~innen, '292114')
    # Hose: drei Reihen schwarz wie in der Idle, der Rest Bein mit dunkelbraunem Rand, Glanz links, Schatten rechts
    start = hose & F.dicker(gurt & (hoch == 0), 1)
    weit = abstand(start if start.sum() > 1 else hose & F.dicker(da & ~hose, 1), hose)
    if start.sum() > 1 and kopf_da.any():              # gemessen wird längs des Körpers (vom Kopf zur Hose): Der Saum bleibt gerade, auch wenn ein Arm den halben Gürtel verdeckt
        c0, c1 = np.argwhere(kopf_da).mean(0), np.argwhere(hose).mean(0)
        u = (c1 - c0) / max(np.hypot(*(c1 - c0)), 1e-6)
        yy, xx = np.mgrid[:Z, :Z]
        t = yy * u[0] + xx * u[1]
        kern = hose & (nachbar(hose) >= 3)             # ab der obersten Zeile der Hose selbst; Gürtelreste am Arm zählen nicht, sonst wäre die Hose weg
        weit = np.where(hose, np.clip(np.round(t - t[kern if kern.any() else start].min()) - 1, 0, 98), 99).astype(int)
    bein = hose & ((weit > 1) | (weit >= weit[hose].max() - 1 if hose.any() else False))      # die Füße sind immer nackt, auch wenn im Ausfallschritt wenig Bein zu sehen ist
    setze(hose & ~bein, '000000')
    setze(hose & ~bein & innen & (weit > 0), '202020')
    haut = bein & innen
    setze(bein & ~innen, '292114')
    setze(haut, 'f6bd7b')
    links, rechts = np.zeros_like(haut), np.zeros_like(haut)
    links[:, 1:], rechts[:, :-1] = haut[:, :-1], haut[:, 1:]
    # wie in der Idle: oben am Bein ein Licht, darunter die Schattenseite, der Fuß dunkler; von der Seite Knie vorn hell, Wade hinten im Schatten, Ferse dunkel
    fuss = np.zeros_like(haut)
    for i in inseln(haut):
        fuss |= i & (weit >= weit[i].max()) & (weit[i].max() > 3)
    if seite in ('w', 'sw', 'nw'):                     # Blick nach links (rechte Ansichten werden erst am Ende gespiegelt)
        setze(haut & ~rechts & links, 'd5a464')
        setze(haut & ~links & rechts & (weit < 4), 'ffd5a4')
        setze(fuss, 'd5a462')
        setze(fuss & ~links & rechts, 'f6bd7b')
        setze(fuss & ~rechts & links, 'b57a2d')
    else:
        setze(haut & ~rechts & links & (weit == 2), 'ffe6d5')
        setze(haut & ~links & rechts & (weit > 3), 'd5a464')
        setze(fuss, 'd5a462')
        if seite == 'n':                               # von hinten: Kniekehle und Ferse
            setze(haut & links & rechts & (weit == 4), 'd5a464')
            setze(fuss & links & rechts, 'b57a2d')
    # Hals: Bartas' Bartschatten wird Haut
    nah = F.dicker(kopf_da, 3)
    braun = ist(a, [rgb('311800'), rgb('261300')]) & ~(gurt & (hoch < 4))
    setze(braun, '292114')
    setze(braun & F.dicker(kopf_da, 2) & (nachbar(da) >= 3), '665231')
    bart = ist(a, [rgb(h) for h in ('665231', '725c36', '676763', '454542')]) & nah
    setze(bart & innen, 'd5a462')
    setze(bart & ~innen, '665231')
    return o


def stauche(a, n=2):
    """Der Alien ist zwei Pixel kleiner als Bartas (wie in seiner Idle): Zeilen aus den Beinen nehmen, der Rest rückt nach."""
    unten = np.nonzero(a[..., 3].any(1))[0].max()
    for s in (unten - 9, unten - 5)[:n]:              # eine Zeile Bauch (dort saß Bartas' breiter Gürtel) und eine der Hose: Gürtel, Glanzkante und Beine bleiben ganz
        a = a.copy()
        a[1:s + 1] = a[:s].copy()
        a[0] = 0
    return a


# ---- Monias -----------------------------------------------------------------------------------------------------------------------------------------------
def kleider(skin, a, roh, duesen, kopf_da, seite):
    """Das übertragene Bild auf den Umriss der Vorlage a zurückschneiden; was PixelLab ausließ, kommt von den Nachbarn, das Jetpack von der Vorlage."""
    q = F.rasten(roh, PAL[skin])
    o, da = np.zeros_like(a), a[..., 3] > 0
    gut = da & (q[..., 3] > 0)
    o[gut] = q[gut]
    for _ in range(4):
        for y, x in zip(*np.nonzero(da & (o[..., 3] == 0))):
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                if 0 <= y + dy < Z and 0 <= x + dx < Z and o[y + dy, x + dx, 3]:
                    o[y, x] = o[y + dy, x + dx]
                    break
    for alt, neu in TAUSCH[skin].items():
        o[ist(o, [rgb(alt)])] = (*rgb(neu), 255)
    if skin == 'delusional-monia':                     # rosa nur der Fleck auf den Stiefeln, der Rock ist dunkelrot
        rosa, schwarz = ist(o, [rgb('c05e7d')]), (o[..., 3] > 0) & (o[..., :3].max(-1) < 60) & ~ist(o, [rgb('3c1416')])
        o[rosa & (nachbar(schwarz | (o[..., 3] == 0)) < 2)] = (*rgb('3c1416'), 255)
        # Rocksaum wie in der Idle: eine Reihe Spitze (grau und hell im Wechsel) direkt am Rock, darunter Haut; im Rock selbst keine Hautpixel
        rock = ist(o, [rgb('3c1416')])
        links, rechts = np.zeros_like(rock), np.zeros_like(rock)
        links[:, 1:], rechts[:, :-1] = rock[:, :-1], rock[:, 1:]
        o[(o[..., 0] > 200) & (o[..., 3] > 0) & links & rechts] = (*rgb('3c1416'), 255)
        rock = ist(o, [rgb('3c1416')])
        am = np.pad(rock, 1)
        am = am[:-2, :-2] | am[:-2, 1:-1] | am[:-2, 2:] | am[1:-1, :-2] | am[1:-1, 2:] | am[2:, :-2] | am[2:, 1:-1] | am[2:, 2:]
        weiss = ist(o, [rgb('ffffff'), rgb('ddd3d4')])
        saum = weiss & am
        yy, xx = np.mgrid[:Z, :Z]
        o[saum & ((xx + yy) % 2 == 1)] = (*rgb('7d6a6c'), 255)
        o[saum & ((xx + yy) % 2 == 0)] = (*rgb('ddd3d4'), 255)
        o[weiss & ~saum & F.dicker(saum, 1) & ~F.dicker(rock, 1)] = (*rgb('f7cdb2'), 255)
    yy, xx = np.mgrid[:Z, :Z]
    jet = np.zeros_like(da)
    for x, y, *_ in duesen or []:
        jet |= da & (np.hypot(xx - x, yy - y) < 7) & (a[..., :3].max(-1) < 70) & (a[..., :3].max(-1).astype(int) - a[..., :3].min(-1) < 6)
    o = anzug(skin, o, a, kopf_da, seite, jet)
    o[jet] = a[jet]
    return o


# Monias Anzug hat in jedem Bild schon Licht und Schatten. `stufe` liest sie ab (0 = Kontur … 10 = Glanzkante), die Kleider der Skins bekommen damit dieselben
# Falten an derselben Stelle, Bild für Bild, ohne zu flackern.
def stufe(a):
    return np.searchsorted([9, 18, 24, 29, 34, 43, 53, 61, 72, 87], a[..., :3].max(-1))


def grau(a, bis=100):
    m = a[..., :3].max(-1).astype(int)
    return (a[..., 3] > 0) & (m < bis) & (m - a[..., :3].min(-1) < 12)


def male(o, m, h):
    o[m] = (*rgb(h), 255)


def abwaerts(rock, feld, dh):
    """Schritte vom Rocksaum weg durch das Feld, aber nur vom Kopf fort (dh = Abstand zum Kopf wächst oder bleibt): Das sind die Beine, in jeder Lage. 99 = nicht erreicht."""
    d, rand = np.full(rock.shape, 99), []
    for y, x in zip(*np.nonzero(rock)):
        for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= v < Z and 0 <= u < Z and feld[v, u] and dh[v, u] > dh[y, x] and d[v, u]:
                d[v, u] = 0
                rand.append((v, u))
    while rand:
        y, x = rand.pop(0)
        for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= v < Z and 0 <= u < Z and feld[v, u] and d[v, u] == 99 and dh[v, u] >= dh[y, x]:
                d[v, u] = d[y, x] + 1
                rand.append((v, u))
    return d


def anzug(skin, o, a, kopf_da, seite, jet):
    """Kleider wie in der Hero-Idle des Skins, überall: Wo was sitzt (Rock, Jacke, Hemd), sagt das übertragene Bild o; wie hell es dort ist, sagt das Original a.
    Die Beine zählen vom Rocksaum weg (Abstand d): erst Strumpf bzw. Hautstreifen, dann Stiefel mit dem Glanzpunkt, den Monias Stiefel an der Stelle hat.
    Jetpack (jet und alles, was in beiden Bildern neutral dunkel ist) bleibt Pixel für Pixel das des Originals."""
    o, da, lv = o.copy(), a[..., 3] > 0, stufe(a)
    hell = da & (a[..., :3].max(-1) > 150)             # im Original Haut, Hemd, Gürtel
    rand = da & (nachbar(da) < 4)
    licht = skin == 'lightning-fast-monia'
    if licht:
        stoff = ist(o, [rgb(h) for h in ('9a99ae', 'd0cfd8', 'ffffff', 'faffff', '6c6d76', '5f5e66', '595c62', '9fb2bc', '667376', '6c6d76')]) & ~kopf_da
    else:
        stoff = ist(o, [rgb(h) for h in ('3c1416', '7d6a6c', 'ddd3d4')]) & ~kopf_da & F.dicker(ist(o, [rgb('3c1416')]), 1)
    bein = np.zeros_like(da)
    if stoff.sum() > 2 and kopf_da.any():
        dh = abstand(F.dicker(kopf_da, 2) & da, da)
        haut = da & ((a[..., 0] > 200) & (a[..., 2] < 235) | ist(a, [rgb('311800')]))
        feld = da & ~stoff & ~kopf_da & ~haut & ~jet & (dh < 99)
        # der Rock ist das Stück Stoff, das am weitesten vom Kopf liegt und hinter dem noch Beine kommen (näher am Kopf: Hemd, Kragen; ganz außen: Glanz der Stiefel)
        teile = sorted(((dh[i].mean(), i) for i in inseln(stoff & (dh < 99)) if i.sum() > 2), key=lambda t: -t[0])
        rock = None
        for m, i in teile:
            if rock is None and (abwaerts(i, feld, dh) < 8).sum() > 7:
                rock, fern = i.copy(), m
            elif rock is not None and m >= fern - 1.5:
                rock |= i
        if rock is not None:
            rest_stoff = stoff & ~rock & (dh > fern)  # Stoffreste jenseits des Rocks gehören zu den Beinen
            stoff = stoff & ~rest_stoff
            d = abwaerts(rock, feld | rest_stoff, dh)
            bein = d < 8
            dunkel = bein & (lv == 0)
            if licht:
                male(o, bein & (d == 0), '5f433a')
                male(o, bein & (d == 0) & (lv >= 4), '8e7c70')
                male(o, bein & (d > 0), '202128')
                male(o, bein & (d > 0) & (lv >= 4), '262e34')
                glanz = bein & (d > 1) & (lv >= 6)
                male(o, bein & (d > 0) & (lv >= 4) & F.dicker(glanz, 1), '667376')
                male(o, glanz, '9fb2bc')
                male(o, dunkel, '000200')
                # Kleid: hell lila-grau, Falten aus dem Original, heller Saum zu den Beinen hin
                k = rock & ~haut
                male(o, k, '9a99ae')
                male(o, k & (lv <= 2), '6c6d76')
                male(o, k & ((lv >= 6) | hell), 'd0cfd8')
                male(o, k & (lv == 0), '595c62')
                male(o, k & (lv > 0) & F.dicker(bein, 1), 'd0cfd8')
                male(o, k & (lv == 0) & rand, '0a050b')
            else:
                male(o, bein & (d == 0), 'f7bc97')
                male(o, bein & (d == 0) & (lv >= 5), 'f7cdb2')
                male(o, bein & (d == 1), '161622')
                male(o, bein & (d == 1) & (lv >= 4), '322830')
                male(o, bein & (d > 1), '1c1620')
                male(o, bein & (d > 2) & (lv >= 6), 'c05e7d')
                male(o, dunkel, '000200')
                male(o, ist(o, [rgb('c05e7d')]) & ~bein & ~kopf_da, '1c1620')
    rest = da & ~bein & ~kopf_da & ~stoff
    beide = rest & grau(o) & grau(a)
    if licht:                                          # Jacke = Monias Jacke samt Glanzkante
        o[beide] = a[beide]
        male(o, beide & (lv >= 9), '5b5a5f')
    else:                                              # Jacke violett wie von vorn, Falten aus dem Original
        p = o[..., :3].astype(int)
        viol = rest & (p.max(-1) < 130) & (p[..., 2] - p[..., :2].min(-1) >= 8) & ~hell
        viol |= rest & ist(o, [rgb('ffffff'), rgb('ddd3d4')]) & ~F.dicker(kopf_da, 2) & grau(a)      # weiße Sprenkel auf der Jacke; der Kragen am Hals bleibt
        if seite in ('s', 'sw', 'w'):                  # von hinten liegt dort das Jetpack
            n8 = np.pad(viol, 1).astype(int)
            n8 = sum(n8[1 + y:65 + y, 1 + x:65 + x] for y in (-1, 0, 1) for x in (-1, 0, 1) if y or x)
            viol |= beide & (n8 >= 3)
        o[beide & ~viol] = a[beide & ~viol]
        male(o, beide & ~viol & (lv >= 9), '40413f')    # die hellsten Kanten des Jetpacks gibt es in ihrer Palette nicht
        for bis, h in ((0, '0e100c'), (2, '170e23'), (4, '242338'), (6, '362d42'), (8, '443b50'), (10, '473b5f')):
            male(o, viol & (lv <= bis) & (lv >= (bis - 1 if bis else 0)), h)
    return o


# Was am Kopf im Wind schwankt: je Ansicht (Zeilen darüber schwanken seitlich, Spalten des Zopfs heben und senken sich). Lightning-Fast hat keinen Zopf, bei ihr
# schwankt nur die Locke; bei Delusional die Schlaufe, und der Zopf sitzt von hinten links.
WIND = {
    'delusional-monia': {'s': (18, (39, 45)), 'sw': (18, (39, 45)), 'w': (20, (39, 45)), 'nw': (19, (20, 27)), 'n': (19, (20, 27))},
    'lightning-fast-monia': {'s': (18, None), 'sw': (18, None), 'w': (19, None), 'nw': (18, None), 'n': (18, None)},
}


def wehe(skin, k, seite, n):
    """Haar im Wind: was über dem Scheitel steht, schwankt seitlich, der Zopf hebt und senkt sich (je ein Pixel)."""
    w = n * 2 * np.pi / 10.67
    dx, dy = int(round(.9 * np.sin(w))), int(round(.9 * np.sin(w - 1)))
    o, (oben, sp) = k.copy(), WIND[skin][seite]
    if dx:
        o[:oben] = np.roll(k[:oben], dx, 1)
    if dy and sp:
        o[:, sp[0]:sp[1]] = np.roll(o[:, sp[0]:sp[1]], dy, 0)
    return o


# ---- Beato the Golden Witch -------------------------------------------------------------------------------------------------------------------------------
GOLD = 'beato-the-golden-witch'
GHUT = {'782a31': 'a1623f', 'ab3c46': 'cd9c56', 'b05961': 'f8bc77', '44181c': '5a2001', '28181a': 'af2441', '3d2c2e': 'c73b56', '1a080a': '940825', '1a0607': '000200', '000000': '000200'}
GKLEID = {'1a0607': '15080a', '1a080a': '15080a', '28181a': '2b1b1c', '3d2c2e': '503e3f', '290a0c': '301c25', 'ab3c46': 'd8dfe7', '782a31': 'd8dfe7', 'b05961': 'ffffff', '44181c': '471a1e', '000000': '000200', 'f4f7f3': '763940', 'f2ffff': '763940', '474946': '3f1517'}


def goldidle(k):
    return hero_idle[k // 24 * Z:k // 24 * Z + Z, k % 24 * Z:k % 24 * Z + Z]


def tausche(a, farben):
    o = a.copy()
    for alt, neu in farben.items():
        o[ist(a, [rgb(alt)])] = (*rgb(neu), 255)
    return o


def goldkopf(k, m):
    """Ein Kopf der Butterfly Witch mit dem Hut der Golden Witch: braune Krempe, rote Kuppe (die Zuordnung ist die, mit der die alten Frames umgefärbt wurden, nur rückwärts)."""
    o = tausche(k, GHUT)
    kuppe, dunkel = inseln(ist(k, [rgb('28181a'), rgb('3d2c2e')]) & m), ist(k, [rgb('1a080a')]) & m
    gross = max(kuppe, key=lambda i: i.sum(), default=np.zeros((Z, Z), bool))
    for i in kuppe:                                    # nur die Kuppe selbst ist rot, der dunkle Rand der Krempe nicht
        if i is not gross:
            o[i] = (*rgb('5a2001'), 255)
    o[dunkel & (nachbar(gross) < 2)] = (*rgb('000200'), 255)
    return o


def goldkleid(a, kopf_da, nacken):
    """Kragen weiß, Kleid braunschwarz mit dem gekreuzten Muster (links braun, rechts orange), der lange Saum dunkelrot statt Strümpfe. nacken = (x, y): Das Muster hängt am Körper."""
    o = tausche(a, GKLEID)
    o[kopf_da] = a[kopf_da]
    yy, xx = np.mgrid[:Z, :Z]
    u, v = xx - nacken[0], yy - nacken[1]
    stoff = ist(o, [rgb('2b1b1c'), rgb('503e3f')]) & ~kopf_da & (nachbar(o[..., 3] > 0) == 4)
    o[stoff & (u >= 1) & ((u - v) % 5 == 0)] = (*rgb('e77a2f'), 255)
    o[stoff & (u < 1) & ((u + v) % 4 == 0)] = (*rgb('73390b'), 255)
    return o


def goldbild(bew, seite, k):
    i = AUSWAHL['beato'][bew]['b'][seite][1]
    i = i[min(k, len(i) - 1)]
    if isinstance(i, str) and i.startswith('alt:'):
        y, x = (int(q) for q in i.split(':')[1:])
        a = F.WALT[y * Z:y * Z + Z, x * Z:x * Z + Z]
        if 9 <= x <= 13:                               # Hut in der Hand oder vor der Brust
            hut = tausche(a, GHUT)
            o = goldkleid(a, np.zeros((Z, Z), bool), (32, 35))
            nur = F.dicker(ist(a, [rgb('782a31'), rgb('b05961'), rgb('44181c')]), 4) & (np.mgrid[:Z, :Z][1] > 38 if x == 9 else np.mgrid[:Z, :Z][0] > 34)
            o[nur] = hut[nur]
            return F.rasten(o, PAL[GOLD])
        kopf_da = (np.mgrid[:Z, :Z][0] < 34) & (F.dicker(F.WKOPF[:Z, :Z, 3] > 0, 1))
        o = goldkleid(a, kopf_da, (32, 35))
        o[kopf_da] = goldkopf(a, kopf_da)[kopf_da]
        return F.rasten(o, PAL[GOLD])
    sch, i = bildnr('beato', bew, seite, k)
    a = F.streifen('beato', *sch)[0][i]
    v, d, dy, dx, aus = F._kopf[('beato', *sch)][i]
    m = np.roll(F.drehkopf(F.kopf('beato', v, aus, i), d), (dy, dx), (0, 1))[..., 3] > 0
    o = goldkleid(a, m, F.rueckenpunkt((v, d, dy, dx, aus))[:2])
    o[m] = goldkopf(a, m)[m]
    return F.rasten(o, PAL[GOLD])


def idle_gold():
    blatt = np.array(Image.open(os.path.join(ZIEL, 'beato-idle.png')).convert('RGBA'))
    for r, (s, sp) in enumerate(REIHEN):
        for k in range(48):
            z = np.s_[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z]
            if s == 's':
                blatt[z] = goldidle(k)
                continue
            a = blatt[z][:, ::-1] if sp else blatt[z]
            kopf_da = np.zeros((Z, Z), bool)
            kopf_da[:34] = F.dicker(F.WKOPF[:Z, SEITEN.index(s) * Z:SEITEN.index(s) * Z + Z, 3] > 0, 1)[:34]
            o = goldkleid(a, kopf_da, (32, 35))
            o[kopf_da] = goldkopf(a, kopf_da)[kopf_da]
            o = F.rasten(o, PAL[GOLD])
            blatt[z] = o[:, ::-1] if sp else o
    return blatt


hero_idle = np.array(Image.open(os.path.join(QS, GOLD + '-idle.png')).convert('RGBA'))


# ---- Mega-Warrior Karian ----------------------------------------------------------------------------------------------------------------------------------
# Helm, Schulterplatten und Umhang kommen aus seinem Original (Motiv L1435, von vorn) und dessen Drehung (quellen/skins/mega-warrior-karian-ansichten.png, PixelLab, eine Drehung, Saat 3);
# darunter steckt Karians Körper in weißer Rüstung. Der Umhang ist breiter als Karian: Er hängt von vorn hinter ihm und deckt ihn von hinten.
MEGA, MSPALTE = 'mega-warrior-karian', {'s': 0, 'sw': 7, 'w': 6, 'nw': 5, 'n': 4}
MVERSATZ = {'s': (0, -1), 'sw': (0, -1), 'w': (1, 0), 'nw': (0, 0), 'n': (0, -1)}
MKLEID = {'2f007b': 'a5adc6', '33109c': 'a5adc6', '5010ad': 'a5adc6', '6821ef': 'e1e1f4', '7029f7': 'e1e1f4', '864aff': 'fbfbff', '9e6bff': 'fbfbff', 'b08cff': 'fbfbff',
          '4a0008': '7b7c8a', '7b0818': 'e1e1f4', 'a51821': 'fbfbff', 'c62129': 'fbfbff', 'f6bd7b': 'fbfbff', 'd5a462': 'e1e1f4', 'b47b31': 'a5adc6', '8b5210': '7b7c8a', 'ffd5a4': 'fbfbff', 'f6cd8b': 'fbfbff',
          '311800': '404141', '310800': 'a5adc6', '201800': '404141', '292100': '404141', '000000': '404141'}


def megateil(seite, was):
    """Büste (Helm und Schultern) oder Umhang aus der Ansicht, an Karians Kopf ausgerichtet."""
    k = ('mega', seite, was)
    if k not in _lager:
        i = MSPALTE[seite]
        a = np.array(Image.open(os.path.join(QS, MEGA + '-ansichten.png')).convert('RGBA'))[:, i * Z:i * Z + Z]
        y, x = np.mgrid[:Z, :Z]
        rot = (a[..., 0] > a[..., 2].astype(int) + 14) & (a[..., 1] < 90)
        if was == 'bueste':
            m = y <= 34
            if seite == 'w':
                m &= x >= 26
        else:
            m = {'s': (y >= 34) & ((x <= 27) | (x >= 36)) & rot, 'sw': (y >= 35) & ((x >= 35) | (x <= 27)) & rot, 'w': (y >= 34) & (x >= 33) & ((a[..., :3].max(-1) < 130) | rot),
                 'nw': (y >= 30) & (x >= 29), 'n': (y >= 30)}[seite]
        t = np.where((m & (a[..., 3] > 0))[..., None], a, 0)
        if was == 'umhang' and seite in ('s', 'sw'):   # zwischen den beiden Hälften hängt Stoff, den man sieht, sobald er in die Knie geht
            t[(y >= 34) & (y <= 43) & (x >= 25) & (x <= 38) & (t[..., 3] == 0)] = (*rgb('4b1616'), 255)
        _lager[k] = np.roll(t, MVERSATZ[seite], (0, 1))
    return _lager[k]


def wende(a, d, um):
    """Ein ganzes Bild um die Mitte des Originalkopfes `um` drehen (dieselbe Mitte wie `drehkopf`)."""
    if not d:
        return a
    ys, xs = np.nonzero(um[..., 3])
    cy, cx = (ys.min() + ys.max() + 1) // 2, (xs.min() + xs.max() + 1) // 2
    return np.roll(np.rot90(np.roll(a, (32 - cy, 32 - cx), (0, 1)), d), (cy - 32, cx - 32), (0, 1))


def megabild(a, seite, v, d, dy, dx, kopf_da, k):
    """a = Karians fertiges Bild; kopf_da = sein Kopf darin; k = Bildnummer (der Saum des Umhangs schwingt)."""
    um = F.kopf('karian', v, '', 0)
    kleid = tausche(a, MKLEID)
    kleid[kopf_da] = 0
    gurt = (np.mgrid[:Z, :Z][0] == 38 + dy) & (a[..., 3] > 0) & ~kopf_da & (d == 0) & (np.abs(np.mgrid[:Z, :Z][1] - 32 - dx) < 6) & ist(kleid, [rgb('fbfbff'), rgb('e1e1f4'), rgb('7b7c8a')])
    kleid[gurt] = (*rgb('712823'), 255)
    umhang = megateil(v, 'umhang').copy()
    s = [0, 1, 1, 0, 0, -1, -1, 0][k % 8]
    if s:
        umhang[41:] = np.roll(umhang[41:], s, 1)
    setze = lambda o, t: np.where(t[..., 3:] > 0, t, o)
    teil = lambda t: np.roll(wende(t, d, um), (dy, dx), (0, 1))
    o, tuch = np.zeros_like(a), teil(umhang)
    if d == 0:                                         # der Umhang staucht sich am Boden, er reicht nie tiefer als die Füße
        tuch[np.nonzero(a[..., 3])[0].max() + 1:] = 0
    for t in ((kleid, tuch) if v in ('nw', 'n') else (tuch, kleid)):
        o = setze(o, t)
    return F.rasten(setze(o, teil(megateil(v, 'bueste'))), PAL[MEGA])


def mega(bew, seite, k):
    sch, i = bildnr('karian', bew, seite, k)
    a = F.streifen('karian', *sch)[0][i]
    v, d, dy, dx, aus = F._kopf[('karian', *sch)][i]
    return megabild(a, seite, v, d, dy, dx, np.roll(F.drehkopf(F.kopf('karian', v, aus, i), d), (dy, dx), (0, 1))[..., 3] > 0, k)


def idle_mega():
    """Von vorn seine Hero-Idle; die übrigen Ansichten atmen wie Karian."""
    h, blatt = hero(MEGA), np.array(Image.open(os.path.join(ZIEL, 'karian-idle.png')).convert('RGBA'))
    b, hoch = h.shape[1] // 48, h.shape[0]
    unten = max(np.nonzero(h[:, :b * 48, 3])[0])
    for r, (s, sp) in enumerate(REIHEN):
        g = F.vorlage('karian', 'grund')[:, SEITEN.index(s) * Z:SEITEN.index(s) * Z + Z]
        for k in range(48):
            z = np.s_[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z]
            if s == 's':
                o = np.zeros((Z, Z, 4), np.uint8)
                o[45 - unten:45 - unten + hoch, 32 - b // 2:32 - b // 2 + b] = h[:, k * b:k * b + b]
                blatt[z] = o
                continue
            dy = int(np.nonzero(blatt[z][..., 3].any(1))[0].min() - np.nonzero(g[..., 3].any(1))[0].min())
            a = blatt[z][:, ::-1] if sp else blatt[z]
            o = megabild(a, s, s, 0, dy, 0, np.roll(F.kopf('karian', s, '', 0), dy, 0)[..., 3] > 0, k // 2)
            blatt[z] = o[:, ::-1] if sp else o
    return blatt


# ---- Ida the Fire Princess --------------------------------------------------------------------------------------------------------------------------------
# In ihrer Hero-Idle hockt sie in einem Flammenbett, zu sehen sind nur Kopf und Ärmel. Der Kopf von vorn ist der Originalkopf (Motiv L1545), Seite und Rücken aus einer Drehung davon
# (quellen/skins/ida-the-fire-princess-ansichten.png, PixelLab, eine Drehung, Saat 2); darunter Idas Körper in ihren Farben. Das Feuer malt wie bei Ida die Anzeige, es wächst mit dem Schaden.
PRINZ, PSPALTE = 'ida-the-fire-princess', {'s': 0, 'sw': 0, 'w': 6, 'nw': 5, 'n': 4}
PKLEID = {'0f0404': '040405', '170606': '141215', '1f0304': '3b0503', '2b0c0c': '3b0503', '390508': '4c0a0b', '441313': '600000', '590f13': '600000', '6d1213': '751a15', '762121': '751a15', '952328': 'a72c27', '972a2a': 'a72c27', 'ac1c1e': 'a72c27', 'af3232': 'a1362e', 'bd5a39': '974e2b', 'cb4848': 'e30000',
          '292929': '141215', '383838': '1c2029', '525252': '222931', '6a6a6a': '384651', '7b7b7b': '384651', 'f6cd8b': 'f4ba8a', 'd5a462': 'd2a077', 'b47b31': '8c3f21', 'f6bd7b': 'de9b55', 'c17c42': '974e2b', '996132': '702913'}


def prinzkopf(seite, aus=''):
    k = ('prinz', seite, aus)
    if k in _lager:
        return _lager[k]
    i = PSPALTE[seite]
    a = np.array(Image.open(os.path.join(QS, PRINZ + '-ansichten.png')).convert('RGBA'))[:, i * Z:i * Z + Z]
    y, x = np.mgrid[:Z, :Z]
    p = a[..., :3].astype(int)
    rot, haut = (p[..., 0] > 70) & (p[..., 1] < 60), (p[..., 0] > 150) & (p[..., 1] > 110)
    m = (a[..., 3] > 0) & (y <= 32) & (x >= 23) & (x <= 40) if i == 0 else (a[..., 3] > 0) & ((y <= 31) | ((y <= 36) & ~rot & ~haut & (p.max(-1) < 90)))
    if i == 0:
        m &= ~((y >= 31) & ((x < 26) | (x > 37)))
    o = max(F.inseln(m), key=lambda t: t.sum())[..., None] * a
    if i == 0 and aus == 'zu':
        for q in (29, 30, 33, 34):
            o[29, q], o[30, q] = (*rgb('d2a077'), 255), (*rgb('000000'), 255)
    if i == 0 and aus == 'schrei':
        for yy, xx, h in ((31, 31, '600000'), (31, 32, '600000')):
            o[yy, xx] = (*rgb(h), 255)
    if seite == 'w' and aus == 'zu':
        for yy, xx in zip(*np.nonzero(ist(o, [rgb('acd5ff'), rgb('f6ffff'), rgb('ff292d')]))):
            o[yy, xx] = (*rgb('000000' if yy == 30 else 'd2a077'), 255)
    _lager[k] = np.roll(o, -1, 1) if seite == 'sw' else o
    return _lager[k]


def prinzbild(a, v, d, dy, dx, aus, kopf_da):
    """a = Idas fertiges Bild, kopf_da = ihr Kopf darin. Ihr Haar weg, schwarzes Haar bis auf die Schultern, Kopf der Prinzessin darauf."""
    um = F.kopf('ida', v, '', 0)
    if d:
        um = F.straehnen(um)
    y, x = np.mgrid[:Z, :Z]
    lage = lambda t: np.roll(wende(t, d, um), (dy, dx), (0, 1))
    o = tausche(a, PKLEID)
    o[kopf_da] = 0
    nacken = np.zeros((Z, Z, 4), np.uint8)
    nacken[(um[..., 3] > 0) & (y >= 31) & (np.abs(x - 31.5) < 6.5)] = (*rgb('141215'), 255)
    for t in (lage(nacken), lage(prinzkopf(v, aus))):
        o = np.where(t[..., 3:] > 0, t, o)
    k = lage(prinzkopf(v, aus))[..., 3] > 0
    for _ in range(7):                                 # lose Strähnen von Idas Haar neben dem neuen Kopf
        q = np.pad(o[..., 3] > 0, 1).astype(int)
        o[(q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:] <= 1) & F.dicker(k, 6) & ~k] = 0
    feuer = ist(o, [rgb(h) for h in F.FLAMME[:4]])      # im Aufgehen in Flammen (W)
    return F.kruemel(np.where(feuer[..., None], o, F.rasten(o, PAL[PRINZ])), 9)


def prinz(bew, seite, k):
    i = AUSWAHL['ida'][bew]['b'][seite][1]
    i = i[min(k, len(i) - 1)]
    if isinstance(i, str) and i.startswith('alt:'):    # sie geht in Flammen auf; das reine Feuer bleibt, wie es ist
        y, x = (int(q) for q in i.split(':')[1:])
        a = F.ALT['ida'][y * Z:y * Z + Z, x * Z:x * Z + Z]
        return a if x == 6 else prinzbild(a, 's', 0, 0, 0, '' if x == 3 else 'schrei', (F.kopf('ida', 's', '', 0)[..., 3] > 0) & ~ist(a, [rgb(h) for h in F.FLAMME[:4]]))
    sch, i = bildnr('ida', bew, seite, k)
    a = F.streifen('ida', *sch)[0][i]
    v, d, dy, dx, aus = F._kopf[('ida', *sch)][i]
    um = F.kopf('ida', v, aus, i)
    return prinzbild(a, v, d, dy, dx, aus, np.roll(F.drehkopf(F.straehnen(um) if d else um, d), (dy, dx), (0, 1))[..., 3] > 0)


def idle_prinz():
    blatt = np.array(Image.open(os.path.join(ZIEL, 'ida-idle.png')).convert('RGBA'))
    for r, (s, sp) in enumerate(REIHEN):
        g = F.vorlage('ida', 'grund')[:, SEITEN.index(s) * Z:SEITEN.index(s) * Z + Z]
        for k in range(48):
            z = np.s_[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z]
            a = blatt[z][:, ::-1] if sp else blatt[z]
            dy = int(np.nonzero(a[..., 3].any(1))[0].min() - np.nonzero(g[..., 3].any(1))[0].min())
            zu = s == 's' and not ist(a[20:34, 26:38], [rgb('acd5ff'), rgb('f6ffff')]).any()
            o = prinzbild(a, s, 0, dy, 0, 'zu' if zu else '', np.roll(F.kopf('ida', s, '', 0), dy, 0)[..., 3] > 0)
            blatt[z] = o[:, ::-1] if sp else o
    return blatt


# ---- Sett Dunking on You ----------------------------------------------------------------------------------------------------------------------------------
# Dieselbe Figur wie Sett, nur glimmt unter der Kapuze kein rotes Auge, sondern ein türkises auf der anderen Seite. Er schaut immer damit, auch wenn Sett die Augen zu hat.
DUNK = 'sett-dunking-on-you'
DUNKAUGE = {'s': [(31, 29, 'ffffff'), (31, 30, '000000'), (31, 33, '00ecfe'), (31, 34, '00ecfe')], 'sw': [(31, 27, 'ffffff'), (31, 28, '000000'), (31, 30, '00ecfe'), (31, 31, '00ecfe')], 'w': [(31, 26, '00ecfe'), (31, 27, '00ecfe')]}


def dunkbild(a, v, d, dy, dx):
    o = a.copy()
    o[ist(a, [rgb('ff0000')])] = (*rgb('b47b31'), 255)
    if v in DUNKAUGE:
        t = np.zeros_like(a)
        for y, x, h in DUNKAUGE[v]:
            t[y, x] = (*rgb(h), 255)
        t = np.roll(wende(t, d, F.kopf('sett', v, '', 0)), (dy, dx), (0, 1))
        m = (t[..., 3] > 0) & (o[..., 3] > 0)
        o[m] = t[m]
    return F.rasten(o, PAL[DUNK])


def dunk(bew, seite, k):
    sch, i = bildnr('sett', bew, seite, k)
    a = F.streifen('sett', *sch)[0][i]
    v, d, dy, dx, _ = F._kopf[('sett', *sch)][i]
    roh = F.ROH.get(('sett', sch[0], sch[1]))
    return dunkbild(a, '' if roh and roh[0] <= i <= roh[1] else v, d, dy, dx)      # wo die Kapuze gemalt blieb, sieht man kein Auge


def idle_dunk():
    """Von vorn seine Hero-Idle (48 Bilder auf Setts 40 verteilt); sonst wie Sett."""
    h, blatt = hero(DUNK), np.array(Image.open(os.path.join(ZIEL, 'sett-idle.png')).convert('RGBA'))
    for r, (s, sp) in enumerate(REIHEN):
        g = F.vorlage('sett', 'grund')[:, SEITEN.index(s) * Z:SEITEN.index(s) * Z + Z]
        for k in range(40):
            z = np.s_[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z]
            if s == 's':
                o, q = np.zeros((Z, Z, 4), np.uint8), k * 48 // 40
                o[16:49, 17:43] = h[:33, q * 26:q * 26 + 26]
                blatt[z] = o
                continue
            a = blatt[z][:, ::-1] if sp else blatt[z]
            dy = int(np.nonzero(a[..., 3].any(1))[0].min() - np.nonzero(g[..., 3].any(1))[0].min())
            o = dunkbild(a, s, 0, dy, 0)
            blatt[z] = o[:, ::-1] if sp else o
    return blatt


def bildnr(figur, bew, seite, k):
    """(Bewegung, Seite, Saat, Bild) hinter Spalte k des Blatts."""
    saat, l = AUSWAHL[figur][bew]['b'][seite]
    i = l[min(k, len(l) - 1)]
    if isinstance(i, str) and '.' in i:                # 'd.4' = Bild 4 aus der Bewegung d
        bew, i = i.split('.')
    s, i = i.split(':') if isinstance(i, str) and ':' in i else (seite, i)
    return (bew, s, saat), int(i)


def einzelbild(skin, bew, seite, k, rechts):
    if skin == GOLD:
        return goldbild(bew, seite, k)
    if skin == MEGA:
        return mega(bew, seite, k)
    if skin == PRINZ:
        return prinz(bew, seite, k)
    if skin == DUNK:
        return dunk(bew, seite, k)
    figur = SKINS[skin]
    sch, i = bildnr(figur, bew, seite, k)
    a = F.streifen(figur, *sch)[0][i]
    v, d, dy, dx, aus = F._kopf[(figur, *sch)][i]
    um = F.kopf(figur, v, '', 0)                       # ersetzt wird der wirkliche Kopf des Bildes (Monias Zopf weht)
    alt = (np.roll(F.drehkopf(um, d), (dy, dx), (0, 1)) | np.roll(F.drehkopf(F.kopf(figur, v, aus, i), d), (dy, dx), (0, 1)))[..., 3] > 0
    if skin == 'alien-invader-bartas':
        w = RECHTS.get(v, v) if rechts else v
        k2 = kopf(skin, w, aus)
        k2 = k2[:, ::-1] if rechts else k2             # das Blatt wird am Ende gespiegelt
        o = a.copy()
        o[alt] = 0
        stand = seite == 's' and not d and ((a[31:, :, 3] > 0) != (BSTAND[31:, :, 3] > 0)).sum() < 4
        if stand and bew not in ('ko', 'schleudern'):  # steht er wie in der Idle, ist es das Bild der Idle
            o = np.roll(alien_front(0), -2, 0)
            o[:31] = 0
        else:
            o = alien_koerper(o, alt, seite)            # Armreifen trägt er nur in seiner Idle von vorn: in Bewegung blitzten sie auf und verschwanden wieder
    else:
        k2 = wehe(skin, kopf(skin, v, aus), v, k)
        roh = np.array(Image.open(os.path.join(QS, f'{skin}-{bew}.png')).convert('RGBA'))
        r = SEITEN.index(seite)
        voll = kleider(skin, a, roh[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z], (F.streifen(figur, *sch)[1] or [None] * 99)[i], alt, seite)
        o = voll.copy()
        alt |= ist(a, F.HAAR)
        o[alt] = 0
        if seite in ('w', 'sw', 'nw') and not d:       # Jetpack-Strebe, die sonst hinter Monias Zopf steckt, ragt sonst wie eine Antenne heraus
            oben = min((t[1] for t in (F.streifen(figur, *sch)[1] or [[]] * 99)[i]), default=0) - 3.5
            strebe = F.dicker(alt, 2) & (a[..., :3].max(-1) < 70) & (np.mgrid[:Z, :Z][0] < oben)
            strebe[:, :int(np.nonzero(alt)[1].mean()) + 3] = False
            o[strebe] = 0
    k2 = np.roll(drehe(k2, d, um), (dy, dx), (0, 1))
    m = k2[..., 3] > 0
    o[m] = k2[m]
    # Zwischen kleinerem Kopf und Rumpf bleibt nichts offen
    for _ in range(3):
        da = o[..., 3] > 0
        loch = alt & ~da & (nachbar(da) >= 3)
        if not loch.any():
            break
        for y, x in zip(*np.nonzero(loch)):
            o[y, x] = o[y + 1, x] if o[y + 1, x, 3] else o[y - 1, x] if o[y - 1, x, 3] else o[y, x - 1]
    if figur == 'monia':                               # wo Monias Zopf den Rumpf verdeckte, schließt der Jackenstoff die Lücke; lose Reste weg
        F.kruemel(o, 7)
        mitte = np.nonzero(m)[0].mean()
        for y in range(int(mitte) - 2, Z):
            z = np.nonzero(o[y, :, 3])[0]
            for p, q in zip(z, z[1:]):
                if 1 < q - p < 6 and alt[y, p + 1:q].all():
                    o[y, p + 1:q] = (*rgb({'delusional-monia': '170e23', 'lightning-fast-monia': '1f201e'}[skin]), 255)
        if not d:                                      # Hals: unter dem Haar darf zwischen Kopf und Rumpf nie der Hintergrund durchscheinen (Lightning-Fasts Haar ist kürzer als Monias)
            hals = int(np.median(np.nonzero(m)[1]))
            for x in range(hals - (6 if seite in ('nw', 'n') else 4), hals + (6 if seite in ('nw', 'n') else 5)):
                y0 = np.nonzero(m[:, x])[0].max(initial=-1)
                unten = np.nonzero(o[y0 + 1:, x, 3])[0] if y0 >= 0 else []
                if len(unten) and 0 < unten[0] < 4:
                    o[y0 + 1:y0 + 1 + unten[0], x] = (*rgb({'delusional-monia': '170e23', 'lightning-fast-monia': '1f201e'}[skin]), 255)
        F.kruemel(o, 7)
    if skin == 'alien-invader-bartas' and bew not in ('ko', 'schleudern'):
        o = np.roll(o, 2, 0) if stand else stauche(o)
    return F.rasten(o, PAL[skin])


def alien_front(k):
    """Bild k der Hero-Idle ohne Funken, Füße auf Zeile 45 wie bei Bartas."""
    f = hero('alien-invader-bartas')[:, k * 32:k * 32 + 32].copy()
    i = max(inseln(f[..., 3] > 0), key=lambda m: m.sum())
    o = np.zeros((Z, Z, 4), np.uint8)
    o[15:47, 16:48] = np.where(i[..., None], f, 0)
    return o


BSTAND = F.BARTAS[:, :Z].astype(int)
PAL = {}
for _s in SKINS:
    _a = hero(_s)
    _u, _n = np.unique(_a[_a[..., 3] > 200][:, :3], axis=0, return_counts=True)
    PAL[_s] = np.array([c for c, n in zip(_u, _n) if n >= 12 and tuple(int(v) for v in c) not in {rgb(h) for h in F.FLAMME + ['b4f6ff']}])


def idle_alien():
    """Von vorn seine Hero-Idle; die anderen Ansichten atmen wie Bartas (figuren.idle_bartas)."""
    n, hub = 24, [0] * 4 + [-1] * 6 + [0] * 4 + [1] * 6 + [0] * 4
    blatt = np.zeros((Z * 8, Z * n, 4), np.uint8)
    for r, (s, sp) in enumerate(REIHEN):
        g = F.BARTAS[:, SEITEN.index(s) * Z:SEITEN.index(s) * Z + Z].copy()
        alt = F.kopf('bartas', s, '', 0)[..., 3] > 0
        g[alt] = 0
        g = alien_koerper(g, alt, s)
        k2 = kopf('alien-invader-bartas', RECHTS.get(s, s) if sp else s, '')
        k2 = k2[:, ::-1] if sp else k2
        g[k2[..., 3] > 0] = k2[k2[..., 3] > 0]
        g = stauche(g)
        for k in range(n):
            a, h = g.copy(), hub[k]
            if h < 0:
                a[:38] = g[1:39]
            if h > 0:
                a[1:40] = g[:39]
            a = F.rasten(a, PAL['alien-invader-bartas'])
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = alien_front(k) if s == 's' else F.spiegeln(a, 'bartas') if sp else a
    return blatt


def idle_monia(skin):
    """Von vorn die Hero-Idle des Skins ohne das Funkeln; die übrigen Ansichten Bild für Bild auf Monias Flugschleife (Umriss, Auf und Ab, Beine, Jetpack und Flammen
    sind ihre), rechts gespiegelt wie in allen Bewegungen."""
    n, h = 32, hero(skin)
    dy0 = h.shape[0] - 37                              # Lightning-Fast ist eine Zeile höher
    grund = np.array(Image.open(os.path.join(QS, skin + '-grund.png')).convert('RGBA'))
    blatt = np.zeros((Z * 8, Z * n, 4), np.uint8)
    feuer = [rgb(x) for x in F.FLAMME]
    for k in range(n):
        o = np.zeros((Z, Z, 4), np.uint8)
        o[12 - dy0:12 - dy0 + h.shape[0], 14:50] = h[:, k * 36:k * 36 + 36]
        o = ohne_funkeln(o, skin, k)
        blatt[2 * Z:3 * Z, k * Z:(k + 1) * Z] = o
    for r, (s, sp) in enumerate(REIHEN):
        if s == 's' or sp:
            continue
        j = SEITEN.index(s)
        b0 = F.flugbild(s, 0)
        ruhe = kleider(skin, b0, grund[:, j * Z:(j + 1) * Z], [], F.MKOPF[s][0][0][..., 3] > 0, s)
        hell = (b0[..., :3].max(-1) < 70) & (b0[..., :3].max(-1).astype(int) - b0[..., :3].min(-1) < 6) & (b0[..., 3] > 0)
        xs = np.arange(Z)[None, :]
        aussen = hell & ((xs < 25) | (xs > 41))        # Ausleger: unverändert
        ruhe[aussen] = b0[aussen]
        haar0 = ist(b0, F.HAAR)
        for k in range(n):
            f = F.flugbild(s, k, True)
            koerper = F.flugbild(s, k)
            notfalls, haar = F.rasten(koerper, PAL[skin]), ist(koerper, F.HAAR)
            _, dy, dx = min((int(np.logical_xor(np.roll(haar0, (y, x), (0, 1)), haar).sum()), y, x) for y in range(-4, 5) for x in range(-2, 3))
            km = np.roll(F.MKOPF[s][0][k][..., 3] > 0, (dy, dx), (0, 1))
            o = np.where(ist(f, feuer)[..., None], f, 0)
            rumpf = (koerper[..., 3] > 0) & ~km
            for y in range(Z):                         # Zeile für Zeile: Um wie viel schwingt das Original hier? Dieselbe Verschiebung bekommt der Skin
                z = np.nonzero(rumpf[y])[0]
                if not len(z) or not 0 <= y - dy < Z:
                    continue
                q = min(range(-2, 3), key=lambda v: (int(np.abs(np.roll(b0[y - dy], v, 0)[z].astype(int) - koerper[y, z]).sum()), abs(v)))
                zeile = np.roll(ruhe[y - dy], q, 0)
                for x in z:
                    o[y, x] = zeile[x] if zeile[x, 3] else notfalls[y, x]
            k2 = np.roll(wehe(skin, kopf(skin, s, 'zu' if 20 <= k < 25 and s != 'nw' and s != 'n' else ''), s, k), (dy, dx), (0, 1))
            m = k2[..., 3] > 0
            o[m] = k2[m]
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = o
    for r, (s, sp) in enumerate(REIHEN):
        if sp:
            quelle = next(i for i, (a, b) in enumerate(REIHEN) if a == s and not b)
            for k in range(n):
                blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = blatt[quelle * Z:(quelle + 1) * Z, k * Z:(k + 1) * Z][:, ::-1]
    return blatt


def ohne_funkeln(o, skin, k):
    """Das Funkeln neben dem Auge entfällt wie bei Monia (Spielgestalter 31.12.2026): Darunter kommt zum Vorschein, was die Nachbarbilder dort zeigen."""
    h, dy0 = hero(skin), hero(skin).shape[0] - 37
    hub = lambda i: int(round(1 - np.cos(2 * np.pi * i / 16)))
    weiss = ist(o, [rgb('b4f6ff'), rgb('ffffff')])
    cy, cx = 12 - dy0 + 8 + dy0 + 5 - hub(k), 14 + 23
    weiss[:cy - 4] = weiss[cy + 5:] = False
    weiss[:, :cx - 4] = weiss[:, cx + 5:] = False
    for y, x in zip(*np.nonzero(weiss)):
        best = None
        for i in list(range(0, 32)):                   # anderes Bild der Schleife, in dem hier kein Funkeln liegt
            yy, xx = y - 12 + dy0 + hub(k) - hub(i), x - 14
            p = h[yy, i * 36 + xx]
            if p[3] == 0 or tuple(int(v) for v in p[:3]) not in {rgb('b4f6ff'), rgb('ffffff')}:
                best = p if best is None or abs(i - k) < best_d else best
                best_d = abs(i - k) if best is p else best_d
        o[y, x] = best if best is not None and best[3] else 0
    return o


def backe(skin, bew):
    figur = SKINS[skin]
    if bew == 'idle':
        Image.fromarray(F.figurentreu(idle_alien() if figur == 'bartas' else idle_gold() if figur == 'beato' else idle_mega() if figur == 'karian' else idle_prinz() if figur == 'ida' else idle_dunk() if figur == 'sett' else idle_monia(skin), skin)).save(os.path.join(ZIEL, f'{skin}-idle.png'), optimize=True)
        return
    m = json.load(open(os.path.join(ZIEL, f'{figur}-{bew}.json'), encoding='utf-8'))
    A = AUSWAHL[figur][bew]
    n = m['frames']
    reihen = [(s, sp) for s, sp in REIHEN if s in A['b']]
    blatt = np.zeros((Z * len(reihen), Z * n, 4), np.uint8)
    for r, (s, sp) in enumerate(reihen):
        for k in range(n):
            a = einzelbild(skin, bew, s, k, bool(sp))
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = F.spiegeln(a, figur) if sp else a
    Image.fromarray(F.figurentreu(blatt, skin)).save(os.path.join(ZIEL, f'{skin}-{bew}.png'), optimize=True)


if __name__ == '__main__':
    with Pool() as p:
        p.starmap(backe, [(s, b) for s, f in SKINS.items() if len(sys.argv) < 2 or s in sys.argv[1:] for b in AUSWAHL[f]], chunksize=1)
