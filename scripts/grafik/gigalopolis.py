#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Gigalopolis, the Mega-City" backen (public/areas/gigalopolis/*.png).

Aufruf:  python3 scripts/grafik/gigalopolis.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/Gigalopolis_the_Mega_City.png) in doppelter Aufloesung, zu den Seiten fortgesetzt: die antike griechische Riesenstadt von schraeg oben -
Haeuschen mit roten Daechern dicht an dicht, Tempel hinter dem Felsgrat, Saeulenallee, Hafen mit Segelschiffen am Holzsteg, gruene Rasenkuppe, helles Pflaster. Vorgabe des
Spielgestalters: „eine riesige antike griechische Stadt, die man aus grosser Hoehe sieht; winzige Menschen als sich bewegende Punkte".
Vorlage quellen/gigalopolis/szene.png von PixelLab (Rezept: skulltop_castle.py; Detailgrad: barrel_home.py): Entwurf aus Kartenteilen (einzelne Haeuser der Karte versetzt),
Neuzeichnung, Vereinfachung. Schlagschatten, Steinplatten und alle Bewegungen entstehen hier.

Ebenen (Komponente `GigalopolisOverlay` in public/app-areas.jsx, Kunsthoehe 100):
  szene.png     320x100  Versatzstueck (deckend)
  rand.png      196x100  98x100 links und rechts fuer sehr breite Bretter, an der Kante gespiegelt
  wellen.png    110x34 x 4 Bilder untereinander (Hafen, ab [HAFEN])
  schiffe.png   110x34 x 2 Bilder untereinander: die drei Schiffe liegen einen Pixel tiefer (gegenlaeufig)
  brunnen.png   11x9 x 4 Bilder nebeneinander, rauch.png 12x20 x 8 Bilder nebeneinander, moewe.png 9x20 x 4 Bilder (mit Schatten), funkel.png 5x5 x 3
Die Laufwege der Menschen (gerade Strecken ueber freiem Pflaster) druckt das Skript als `GIG_WEGE` fuer die Komponente aus.
"""
import os, sys
import numpy as np
from PIL import Image
from area_palette import BAYER, Mischer, leer, rgb, voll, weiter
import area_palette

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..', 'public', 'areas', 'gigalopolis')
W, H = 320, 100
HAFEN = (205, 0, 115, 34)
BRUNNEN = (183, 67)
FARBEN = ['#ffffff', '#e6e6e6', '#d2d2db', '#b9b9b9', '#a8a8a8', '#929292', '#7f7f7f', '#535353', '#3e3e51', '#282834', '#59606e', '#808898', '#a5b0c0', '#7e7d9b', '#9ba3ca',
          '#1f0f04', '#3a2412', '#5a341a', '#6b4a2a', '#6e4421', '#886c44', '#b29466', '#9d612f', '#ca874e', '#68332a', '#9d342f', '#b06746', '#c7855b', '#784437', '#8e503a', '#e37435',
          '#d1a148', '#c5b7a0', '#0f2412', '#18300a', '#2f4e1d', '#3a5a25', '#5b9438', '#80bf59', '#14285a', '#02398c', '#0351c9', '#4e82cb', '#66b6ff', '#b3d8f9']
mische = Mischer(FARBEN, 1.0, lambda a: a.mean(-1, keepdims=True) + (a - a.mean(-1, keepdims=True)) * 1.1)


def speichern(name, a): return area_palette.speichern(ZIEL, name, a)
def zufall(*k):
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / float(0x1000000)


def baum(s, x, y, r):
    """Olivenbaum von schraeg oben: Krone als Kugel (Licht von oben links, gerastert), Stamm, Schatten nach rechts unten."""
    G = ['#18300a', '#2f4e1d', '#3a5a25', '#80bf59']
    for v in range(-1, 2):
        for u in range(-r + 1, r + 2):
            if abs(u) / r + abs(v) / 1.6 < 1.1 and 0 <= y + r + v < H: s[y + r + v, x + u + 1] = rgb('#3a5a25' if (u + v) % 2 else '#2f4e1d')
    for v in (0, 1):
        if y + r - 1 + v < H: s[y + r - 1 + v, x] = rgb('#6b4a2a')
    for v in range(-r, r):
        for u in range(-r, r + 1):
            if (u / r) ** 2 + (v / (r * .85)) ** 2 > 1 or not 0 <= y + v < H: continue
            t = 1.75 - (u + v * 1.2) / r * 1.05; s[y + v, x + u] = rgb(G[int(np.clip(np.floor(t + BAYER[(y + v) % 4, (x + u) % 4] - .1), 0, 3))])


def szene_bauen(roh):
    a = np.asarray(roh, int); s = mische(roh); yy, xx = np.mgrid[:H, :W]; b4 = BAYER[yy % 4, xx % 4]
    hell = (a.min(-1) > 196) & (a.max(-1) - a.min(-1) < 22)
    # zusammenhaengendes Pflaster (Segel, Saeulen und Fronten sind auch hell, aber klein oder umrandet)
    pf = np.zeros((H, W), bool); st = [(170, 60), (160, 62), (240, 58), (20, 70), (60, 90), (130, 72), (300, 60), (215, 95)]
    while st:
        x, y = st.pop()
        if not (0 <= x < W and 0 <= y < H) or pf[y, x] or not hell[y, x]: continue
        pf[y, x] = True; st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    licht = a.sum(-1) > 672; s[pf] = np.where(licht[..., None], rgb('#e6e6e6'), rgb('#d2d2db')).astype('uint8')[pf]
    # Steinplatten: versetzte Fugen, nur jede dritte gezeichnet
    for y in range(H):
        for x in range(W):
            if not pf[y, x]: continue
            r = y // 6; q = (x + (r % 2) * 5) // 10; fuge = (y % 6 == 0 and zufall(q, r, 1) < .34) or ((x + (r % 2) * 5) % 10 == 0 and zufall(q, r, 2) < .34)
            if fuge: s[y, x] = rgb('#d2d2db' if licht[y, x] else '#b9b9b9')
    # Schlagschatten nach rechts unten auf dem Pflaster (weicher Rand im Raster)
    fest = ~pf; sch = np.zeros((H, W)); 
    for d, w in ((1, 1.0), (2, .75), (3, .35)): sch = np.maximum(sch, np.roll(np.roll(fest, d, 1), max(0, d - 1), 0) * w)
    sch[:, :3] = 0; m = pf & (sch > b4); s[m] = rgb('#a8a8a8')
    # Daecher: Terrakotta wie auf der Karte, rechte Dachhaelfte im Raster dunkler
    dach = (a[..., 0] - a[..., 2] > 76) & (a[..., 0] - a[..., 1] > 58) & ~((xx > 208) & (yy < 38) & ((xx < 226) | (yy < 31))); sm = a.sum(-1)
    s[dach] = rgb('#bd440f'); s[dach & (sm < 215)] = rgb('#7a1900'); s[dach & (sm > 365)] = rgb('#ee6428')
    for y in range(H):
        x = 0
        while x < W:
            l = 0
            while x + l < W and dach[y, x + l]: l += 1
            for u in range(x, x + l):
                t = (u - x + .5) / max(1, l)
                if l > 3 and 215 <= sm[y, u] <= 365 and np.clip((t - .42) * 1.9, 0, .8) > b4[y, u]: s[y, u] = rgb('#9d342f')
            x += max(1, l)
    s[(s == rgb('#5b9438')).all(-1) & (yy < 40) & (xx > 204)] = rgb('#9d612f')      # gruene Einzelpixel am Schiffsrumpf
    # Rasen: dunkler Saum gerastert, zur Kuppe hin ein paar helle Halme
    gr = (s == rgb('#5b9438')).all(-1); k = weiter(weiter(pf)) & ~gr; d = np.full((H, W), 9.0)
    for i in range(8): n = weiter(k) & (gr | k); d[n & ~k] = np.minimum(d[n & ~k], i); k = n
    m = gr & (np.clip(.7 - d / 5, 0, 1) > b4); s[m] = rgb('#3a5a25')
    for x, y, w, h in ((170, 66, 14, 13), (195, 78, 14, 10), (148, 86, 14, 11), (204, 88, 14, 11)):      # Baeume der Vorlage schliessen, dann eigene setzen
        z = np.zeros((H, W), bool); z[y:y + h, x:x + w] = True; s[z & ~pf & (yy > 72)] = rgb('#5b9438')
    for n in range(16):
        x, y = 156 + int(zufall(n, 71) * 52), 78 + int(zufall(n, 72) * 19)
        if (s[y, x - 1:x + 2] == rgb('#5b9438')).all(): s[y, x] = rgb('#80bf59'); s[y, x + 1] = rgb('#3a5a25')
    for x, y, r in ((176, 74, 5), (201, 83, 5), (155, 90, 5), (211, 93, 5), (166, 82, 4), (190, 91, 5), (173, 95, 4)): baum(s, x, y, r)
    # Hafen: am Kai tiefer
    blau = (a[..., 2] - a[..., 0] > 110) & (yy < 36) & (xx > 200); m = blau & (np.clip((yy - 23) / 8, 0, .8) > b4); s[blau] = rgb('#0351c9'); s[m] = rgb('#02398c')
    return s, pf, blau


def hafen(s, blau):
    x0, y0, w, h = HAFEN; bl = blau[y0:y0 + h, x0:x0 + w]; kern = bl & np.roll(bl, 1, 1) & np.roll(bl, -1, 1); blatt = leer(w, h * 4)
    for n in range(46):
        x, y, l, p = int(zufall(n, 61) * (w - 6)), 1 + int(zufall(n, 62) * 29), 3 + int(zufall(n, 63) * 5), n % 4
        for i in range(4):
            z = (i + p) % 4
            if z == 0: continue
            for u in (range(x + 1, x + l - 1), range(x, x + l), range(x + 2, x + l + 1))[z - 1]:
                if u < w and kern[y, u]: blatt[i * h + y, u] = voll('#66b6ff' if z == 2 and n % 3 == 0 else '#4e82cb')
    speichern('wellen.png', blatt)
    blatt = leer(w, h * 2); q = s[y0:y0 + h, x0:x0 + w]; blau2 = np.array(voll('#0351c9'))
    for n, (l, r, u) in enumerate(((13, 32, 26), (53, 82, 28), (88, 115, 28))):       # Kasten je Schiff (im Hafenausschnitt); das erste liegt am Steg
        teil = np.zeros((h, w), bool); teil[:u, l:min(r, w)] = True; ship = teil & ~bl; runter = np.zeros_like(ship); runter[1:] = ship[:-1]; runter[0] = ship[0]
        if n == 0: runter[19:] = False; ship[19:] = False                             # Steg und Kai stehen still
        i = 0 if n == 1 else 1; b = blatt[i * h:(i + 1) * h]
        b[ship & ~runter] = blau2; f = np.roll(q, 1, 0); f[0] = q[0]; b[runter & (bl | teil)] = np.dstack([f, np.full((h, w), 255, 'uint8')])[runter & (bl | teil)]
    speichern('schiffe.png', blatt)


def wege(pf):
    """Gerade Strecken ueber freiem Pflaster (die Figur ist 1x2 gross, dazu ein Pixel Abstand zu Haeusern): [x, y, Laenge, waagerecht]."""
    frei = pf.copy(); frei[1:] &= pf[:-1]; frei[:-1] &= pf[1:]; frei &= np.roll(pf, 1, 1) & np.roll(pf, -1, 1); aus = []; belegt = np.zeros((H, W), bool); kand = []
    for y in range(4, H - 2):
        x = 2
        while x < W - 2:
            l = 0
            while x + l < W - 2 and frei[y, x + l]: l += 1
            if l >= 12: kand.append((min(l, 46) * (1 + zufall(x, y, 7)), x + int(zufall(x, y, 8) * max(0, l - 46)), y, min(l, 46), 1))
            x += max(1, l)
    for x in range(2, W - 2):
        y = 3
        while y < H - 3:
            l = 0
            while y + l < H - 3 and frei[y + l, x]: l += 1
            if l >= 11: kand.append((min(l, 34) * (1.1 + zufall(x, y, 9)), x, y, min(l, 34), 0))
            y += max(1, l)
    for _, x, y, l, w in sorted(kand, reverse=True):
        z = belegt[max(0, y - 2):y + 3, x:x + l] if w else belegt[y:y + l, max(0, x - 3):x + 4]
        if z.mean() > .12: continue
        aus.append([int(x), int(y), int(l), w])
        if w: belegt[max(0, y - 1):y + 2, x:x + l] = True
        else: belegt[y:y + l, max(0, x - 1):x + 2] = True
    mitte = [a for a in aus if 48 <= a[0] + (a[2] / 2 if a[3] else 0) <= 272]; aussen = [a for a in aus if a not in mitte]
    return mitte[:40] + aussen[:12]


def kleinteile():
    a = leer(44, 9)                                                              # Brunnen: Strahl steigt, faellt, Ringe im Becken
    for i in range(4):
        q = a[:, i * 11:(i + 1) * 11]
        for y in range((2, 1, 0, 1)[i], 5): q[y, 5] = voll('#ffffff' if (y + i) % 2 else '#b3d8f9')
        for d in (1, 2, 3):
            y = (3, 2, 1, 2)[i] + d; 
            if (d + i) % 2 or d == 1: q[min(7, y), 5 - d] = voll('#b3d8f9'); q[min(7, y), 5 + d] = voll('#66b6ff')
    speichern('brunnen.png', a)
    n, w, h = 8, 12, 20; a = leer(w * n, h); yy, xx = np.mgrid[:h, :w]
    for i in range(n):
        q = a[:, i * w:(i + 1) * w]
        for k in range(4):
            t = (k + i / n) / 4; cx = 1.8 + 7.5 * t ** 1.3 + np.sin((t * 2 + .1) * np.pi) * .7; cy = 18.6 - 17 * t; r = .9 + 1.9 * t; e = np.hypot((xx - cx) / r, (yy - cy) / (r * .85))
            sicht = (e < 1) & (1.35 - t * 1.15 > BAYER[yy % 4, xx % 4]); hell = (xx - cx) + (yy - cy) < 0; q[sicht] = np.where(hell[..., None], voll('#929292'), voll('#686868'))[sicht]
    speichern('rauch.png', a)
    B = [['..w......', '..wg.....', '...wwg...', 'gwwwwwwo.', '...ggg...', '..gg.....', '..g......'], ['.........', '.wwg.....', '...wwg...', 'gwwwwwwo.', '...ggg...', '.ggg.....', '.........'],
         ['.........', '.........', '.wwwgg...', 'gwwwwwwo.', '.ggggg...', '.........', '.........'], ['.........', '.wwg.....', '...wwg...', 'gwwwwwwo.', '...ggg...', '.ggg.....', '.........']]
    C = {'w': '#ffffff', 'g': '#59606e', 'o': '#e37435'}; a = leer(36, 20)
    for i, z in enumerate(B):
        for y, r in enumerate(z):
            for x, c in enumerate(r):
                if c == '.': continue
                a[y, i * 9 + x] = voll(C[c])
                if (x + y) % 2 == 0: a[y + 13, i * 9 + x] = voll('#59606e')
    speichern('moewe.png', a)
    a = leer(15, 5); w, h, d = voll('#ffffff'), voll('#b3d8f9'), voll('#66b6ff'); a[2, 2] = w; a[2, 7] = w; a[2, 12] = w
    for e in (-1, 1): a[2 + e, 7] = a[2, 7 + e] = w; a[2 + 2 * e, 7] = a[2, 7 + 2 * e] = d; a[2 + e, 12 + e] = a[2 + e, 12 - e] = h; a[2 + e, 12] = a[2, 12 + e] = d
    speichern('funkel.png', a)


def main():
    roh = Image.open(os.path.join(HIER, 'quellen', 'gigalopolis', 'szene.png')).convert('RGB'); s, pf, blau = szene_bauen(roh)
    speichern('szene.png', s); speichern('rand.png', np.hstack([s[:, :98][:, ::-1], s[:, -98:][:, ::-1]])); hafen(s, blau); kleinteile(); G = wege(pf)
    print('const GIG_WEGE = ' + str(G).replace(' ', '').replace('],[', '], [') + ';')
    if len(sys.argv) > 1:
        os.makedirs(sys.argv[1], exist_ok=True); L = lambda n: Image.open(os.path.join(ZIEL, n)).convert('RGBA')
        for i in range(2):
            k = L('szene.png')
            def leg(b, x, y): k.paste(b, (x, y), b)
            x, y, w, h = HAFEN; leg(L('wellen.png').crop((0, i * h, w, i * h + h)), x, y); leg(L('schiffe.png').crop((0, i * h, w, i * h + h)), x, y); leg(L('brunnen.png').crop((i * 11, 0, i * 11 + 11, 9)), *BRUNNEN)
            leg(L('rauch.png').crop((i * 36, 0, i * 36 + 12, 20)), 100, 8); leg(L('moewe.png').crop((i * 9, 0, i * 9 + 9, 20)), 230, 30)
            F = ['#0351c9', '#9d342f', '#3a5a25', '#8066b2', '#5a341a', '#ffffff']
            for j, (x, y, l, wa) in enumerate(G):
                u, v = (x + int(l * zufall(j, i)), y) if wa else (x, y + int(l * zufall(j, i)))
                if 0 < v < H - 1: k.putpixel((u, v - 1), tuple(voll('#5a341a'))); k.putpixel((u, v), tuple(voll(F[j % 6])))
            k.resize((1920, 600), 0).save(os.path.join(sys.argv[1], 'bild%d.png' % i))


if __name__ == '__main__':
    main()
