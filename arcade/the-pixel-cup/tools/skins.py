# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Skins backen (Delusional Monia, Lightning-Fast Monia, Alien Invader Bartas, Beato the Golden Witch): sprites/<skin>-<bewegung>.png + .json.

    python3 arcade/the-pixel-cup/tools/skins.py [skin …]     (braucht PIL, numpy; kein PixelLab; nach figuren.py, das die Blätter der Originale backt)

REGEL (Spielgestalter 1.1.2027): Die Blätter sind dieselben wie beim Original, nur das Aussehen ist das des Skins. Darum kommen Bildauswahl, Zeiten, Düsen, Marken und
vor allem der UMRISS des Körpers immer aus figuren.py (`streifen`); hier wird nur neu eingefärbt und der Kopf getauscht (an genau die Stelle, an der figuren.py den
Originalkopf einsetzt: `_kopf`). Kein Pixel des Körpers liegt außerhalb des Umrisses der Vorlage.

* Köpfe: quellen/skins/<skin>-koepfe.png, Zeilen neutral, Schrei, Augen zu; Spalten s sw w nw n ne e se. Von vorn der Kopf der Hero-Idle des Skins. Die Monias werden wie das
  Original nach rechts gespiegelt; Alien Bartas hat eigene rechte Ansichten, damit der Scouter auf seinem linken Auge bleibt.
* Kleider der Monias: quellen/skins/<skin>-<bewegung>.png (Zeilen s sw w nw n, Spalten = Bilder des Blatts): von PixelLab auf die fertigen Bilder der Originale übertragen
  (`uebertragen` in pixellab.py, ein Durchgang), hier auf den Umriss zurückgeschnitten. Der Jetpack bleibt Pixel für Pixel der des Originals.
* Alien Bartas braucht kein PixelLab: Sein Oberkörper ist der des Originals; `alien_koerper` macht aus der Hose die kurze schwarze Hose und nackte Beine.
* Beato the Golden Witch braucht auch keins: Hut und Gesicht sind die aus dem alten Sheet des Spielgestalters (`goldkopf`), das Kleid bekommt `goldkleid` in den Farben ihrer Hero-Idle.
  Ihre Flügel malt die Anzeige (beato-fluegel, `Bild.fluegel`); nur in der Idle von vorn sind sie wie im Original schon im Bild. Die Falterform ist dieselbe (kein eigenes Blatt).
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
SKINS = {'delusional-monia': 'monia', 'lightning-fast-monia': 'monia', 'alien-invader-bartas': 'bartas', 'beato-the-golden-witch': 'beato'}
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


def alien_koerper(a, kopf_da):
    """Bartas' Hose → kurze schwarze Hose und nackte Beine, der Umriss bleibt. Gemessen wird der Abstand zum Gürtel in der Hose selbst, das stimmt in jeder Lage."""
    o, da = a.copy(), a[..., 3] > 0
    setze = lambda m, h: o.__setitem__(m, (*rgb(h), 255))
    dunkel, hose = da & (a[..., :3].max(-1) < 36), np.zeros_like(da)
    for i in inseln(dunkel):
        if i.sum() > 9 and (i[1:, 1:] & i[:-1, 1:] & i[1:, :-1] & i[:-1, :-1]).any():
            hose |= i
    innen = nachbar(da) == 4
    # Gürtel: nur die Zeile an der Hose bleibt braun, was darüber liegt (Bartas' breiter Gürtel, Schnalle) ist beim Alien Bauch
    gurt = ist(a, GURT) & da
    hoch = abstand(gurt & F.dicker(hose, 1), gurt)
    schnalle = ist(a, [rgb('ffff00'), rgb('f6e70e'), rgb('848400')])
    setze(gurt & (hoch == 0), '532900')
    setze(schnalle & (hoch > 0), 'f6bd7b')
    setze(gurt & ~schnalle & (hoch > 0) & (hoch < 4) & innen & (nachbar(gurt) > 1), 'f6bd7b')
    # Hose: drei Reihen schwarz, der Rest Bein mit dunkelbraunem Rand, Glanz links, Schatten rechts
    start = hose & F.dicker(gurt & (hoch == 0), 1)
    weit = abstand(start if start.sum() > 1 else hose & F.dicker(da & ~hose, 1), hose)
    bein = hose & (weit > 2)
    setze(hose & ~bein, '000000')
    setze(hose & ~bein & innen & (weit > 0), '202020')
    haut = bein & innen
    setze(bein & ~innen, '292114')
    setze(haut, 'f6bd7b')
    links, rechts = np.zeros_like(haut), np.zeros_like(haut)
    links[:, 1:], rechts[:, :-1] = haut[:, :-1], haut[:, 1:]
    setze(haut & ~rechts & links, 'd5a462')
    setze(haut & ~links & rechts & (weit == 3), 'ffd5a4')
    # Hals: Bartas' Bartschatten wird Haut
    nah = F.dicker(kopf_da, 3)
    braun = ist(a, [rgb('311800'), rgb('261300')]) & ~(gurt & (hoch < 4))
    setze(braun, '292114')
    setze(braun & F.dicker(kopf_da, 2) & (nachbar(da) >= 3), '665231')
    bart = ist(a, [rgb(h) for h in ('665231', '725c36', '676763', '454542')]) & nah
    setze(bart & innen, 'd5a462')
    setze(bart & ~innen, '665231')
    return o


def armreifen(o, kopf_da):
    """Petrolfarbene Reifen wie in der Idle: an jedem Arm, der vom Körper weg zeigt, drei Pixel vor der Fingerspitze."""
    haut = (o[..., 3] > 0) & ~kopf_da & (o[..., 0] > 190)
    koerper = haut & (o[..., 3] > 0)
    kern = koerper.copy()
    for _ in range(2):
        kern &= nachbar(kern) == 4
    if not kern.any():
        return o
    weit = abstand(F.dicker(kern, 2), koerper)
    weit[weit == 99] = -1
    mitte = np.argwhere(kern).mean(0)
    for i in inseln(weit > 0):
        n = weit[i].max()
        ring = i & (weit == max(1, n - 3))
        if n >= 4 and i.sum() > 7 and ring.sum() < 5 and np.hypot(*(np.argwhere(ring).mean(0) - mitte)) > 9:
            o[ring] = (*rgb('236273'), 255)
    return o


def stauche(a, n=2):
    """Der Alien ist zwei Pixel kleiner als Bartas (wie in seiner Idle): Zeilen aus den Beinen nehmen, der Rest rückt nach."""
    unten = np.nonzero(a[..., 3].any(1))[0].max()
    for s in (unten - 7, unten - 4)[:n]:
        a = a.copy()
        a[1:s + 1] = a[:s].copy()
        a[0] = 0
    return a


# ---- Monias -----------------------------------------------------------------------------------------------------------------------------------------------
def kleider(skin, a, roh, duesen):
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
    yy, xx = np.mgrid[:Z, :Z]
    for x, y, *_ in duesen or []:
        m = da & (np.hypot(xx - x, yy - y) < 7) & (a[..., :3].max(-1) < 70) & (a[..., :3].max(-1).astype(int) - a[..., :3].min(-1) < 6)
        o[m] = a[m]
    return o


def wehe(k, seite, n):
    """Haar im Wind: was über dem Scheitel steht, schwankt seitlich, der Zopf hebt und senkt sich (je ein Pixel)."""
    w = n * 2 * np.pi / 10.67
    dx, dy = int(round(.9 * np.sin(w))), int(round(.9 * np.sin(w - 1)))
    o, oben = k.copy(), {'s': 19, 'sw': 19, 'w': 20, 'nw': 19, 'n': 19}[seite]
    if dx:
        o[:oben - 1] = np.roll(k[:oben - 1], dx, 1)
    if dy:
        sp = slice(39, 45) if seite != 'n' else slice(20, 27)
        o[:, sp] = np.roll(k[:, sp], dy, 0)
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


def bildnr(figur, bew, seite, k):
    """(Bewegung, Seite, Saat, Bild) hinter Spalte k des Blatts."""
    saat, l = AUSWAHL[figur][bew]['b'][seite]
    i = l[min(k, len(l) - 1)]
    s, i = i.split(':') if isinstance(i, str) else (seite, i)
    return (bew, s, saat), int(i)


def einzelbild(skin, bew, seite, k, rechts):
    if skin == GOLD:
        return goldbild(bew, seite, k)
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
            o = armreifen(alien_koerper(o, alt), alt)
    else:
        k2 = wehe(kopf(skin, v, aus), v, k)
        roh = np.array(Image.open(os.path.join(QS, f'{skin}-{bew}.png')).convert('RGBA'))
        r = SEITEN.index(seite)
        voll = kleider(skin, a, roh[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z], (F.streifen(figur, *sch)[1] or [None] * 99)[i])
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
        g = alien_koerper(g, alt)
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
        ruhe = kleider(skin, b0, grund[:, j * Z:(j + 1) * Z], [])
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
            k2 = np.roll(wehe(kopf(skin, s, 'zu' if 20 <= k < 25 and s != 'nw' and s != 'n' else ''), s, k), (dy, dx), (0, 1))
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
        Image.fromarray(idle_alien() if figur == 'bartas' else idle_gold() if figur == 'beato' else idle_monia(skin)).save(os.path.join(ZIEL, f'{skin}-idle.png'), optimize=True)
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
    Image.fromarray(blatt).save(os.path.join(ZIEL, f'{skin}-{bew}.png'), optimize=True)


if __name__ == '__main__':
    with Pool() as p:
        p.starmap(backe, [(s, b) for s, f in SKINS.items() if len(sys.argv) < 2 or s in sys.argv[1:] for b in AUSWAHL[f]], chunksize=1)
