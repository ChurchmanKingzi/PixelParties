#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Gloomy Village" backen (public/areas/gloomy-village/*.png).

Aufruf:  python3 scripts/grafik/gloomy_village.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/Gloomy_Village.png): vier alte Giebelhaeuser auf einer Landzunge zwischen Tannenwald und dunklem See. Landschaft in
doppelter, das Dorf in dreifacher Groesse der Karte (sonst waeren die Haeuser auf dem Brett zu klein), zu den Seiten fortgesetzt; dazu Friedhof, Brunnen, Karren,
Steg mit Kahn, Schilf. Vorlage quellen/gloomy-village/szene.png von PixelLab, Rezept im Kopf von skulltop_castle.py (Entwurf aus Kartenteilen, dann zweimal
/edit-images-v2). Zum Backen ist PixelLab nicht noetig. /animate-with-text-v3 bewegt so kleine, dunkle Einzelheiten kaum: Alle Bewegungen entstehen darum hier.

Ebenen (Komponente `GloomyVillageOverlay` in public/app-areas.jsx, Kunsthoehe 100):
  szene.png    320x100  Versatzstueck (deckend). Der See ist hier gemalt (eigene dunkle Farbleiter, waagerechte Wellenstriche wie auf der Karte)
  rand.png     196x100  98x100 links (Wald) und 98x100 rechts (See) fuer sehr breite Bretter: an der Kante gespiegelt, darum ohne Naht
  wellen.png   320x100 x 4 Bilder untereinander: Wellenstriche, die kommen, wandern und vergehen
  baeume.png   180x100 x 4 Bilder untereinander: Tannenspitzen im Wind (Mitte, rechts, weit rechts, rechts)
  kahn.png     KAHN-Kasten x 2 Bilder: der Kahn liegt einen Pixel tiefer
  licht.png    320x100 x 3 Bilder untereinander: Kerzenlicht in drei Fenstern
  rauch.png    16x26 x 8 Bilder nebeneinander: Schornsteinrauch, zieht nach rechts
  ring.png     11x5 x 4 Bilder, irrlicht.png 7x7 x 3 Bilder, kraehe.png 9x20 x 4 Bilder (mit Schatten), nebel.png 128x16 (wiederholbar)
"""
import os, sys
import numpy as np
from PIL import Image
from area_palette import BAYER, Mischer, leer, rgb, voll, weiter
import area_palette

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..', 'public', 'areas', 'gloomy-village')
W, H = 320, 100

GRUEN = ['#08060c', '#0a1a04', '#0f2412', '#18300a', '#1a4128', '#2f4e1d', '#3a5a25']
GRAU = ['#141414', '#222222', '#323232', '#535353', '#686868', '#7f7f7f', '#929292', '#a8a8a8', '#282834', '#3e3e51', '#59606e', '#808898']
ERDE = ['#27180c', '#3a2412', '#393123', '#5a341a', '#6b4a2a', '#886c44', '#a89370', '#c5b7a0', '#e2d8cb']
def vor(a):
    m = a.mean(-1, keepdims=True); return (m + (a - m) * 1.7) * 1.08
mische_roh = Mischer(GRUEN + GRAU + ERDE, 0.8, vor)              # hohe Strafe: Daecher, Weg und Steine bleiben ruhige Flaechen statt gepunktet
SEE = ['#12101f', '#1a1a2e', '#282834', '#3e3e51', '#59606e', '#808898']          # dunkel -> hell

MOOS = [('#18300a', '#2f4e1d', .5), ('#2f4e1d', '#2f4e1d', 0), ('#2f4e1d', '#2f4e1d', 0), ('#2f4e1d', '#3a5a25', .5), ('#3a5a25', '#3a5a25', 0), ('#3a5a25', '#535353', .25), ('#535353', '#3a5a25', .5)]

TANNE = [('#08060c', '#08060c', 0), ('#0a1a04', '#0f2412', .5), ('#0f2412', '#0f2412', 0), ('#1a4128', '#0f2412', .25), ('#1a4128', '#1a4128', 0), ('#535353', '#1a4128', .25), ('#7f7f7f', '#5b9438', .25)]


def mische(bild):
    """Vorlage -> Palette. Wiese und Tannen bekommen eigene Leitern: ruhige moosgruene Flecken wie auf der Karte (als freie Mischung wird ihr
    Graugruen zum Schachbrett bzw. zu bunten Punkten)."""
    a = np.asarray(bild.convert('RGB'), int); aus = mische_roh(bild); r, g, b = a[..., 0], a[..., 1], a[..., 2]; s = a.sum(-1)
    wiese = (g - r >= 1) & (g - b >= 9) & (s > 196) & (s < 330)
    n = sum(np.roll(np.roll(wiese, dy, 0), dx, 1).astype(int) for dy in (-1, 0, 1) for dx in (-1, 0, 1)); wiese &= n >= 4
    stufe = np.digitize(s, [205, 217, 229, 241, 262, 285]); yy, xx = np.mgrid[:H, :W]
    baum = ~wiese & (g - r >= 2) & (g - b >= 0); st2 = np.digitize(s, [108, 128, 150, 172, 214, 290])
    for leiter, maske, st in ((MOOS, wiese, stufe), (TANNE, baum, st2)):
        for k, (x, y, t) in enumerate(leiter):
            q = maske & (st == k); aus[q] = np.where((t > BAYER[yy % 4, xx % 4])[..., None], rgb(y), rgb(x)).astype('uint8')[q]
    return aus


KAHN = (215, 67, 13, 12)
FENSTER = [(129, 61, 2, 2), (151, 61, 2, 2), (194, 53, 3, 3)]                    # x, y, Breite, Hoehe
# Tannen: Spitze x, y, halbe Breite, Hoehe des schwankenden Teils, Phase
TANNEN = [(22, 66, 7, 13, 0), (68, 71, 7, 13, 1), (130, 72, 7, 13, 2), (96, 29, 6, 12, 3), (12, 7, 6, 11, 1), (28, 13, 6, 11, 2), (54, 8, 6, 11, 0), (70, 4, 6, 11, 3),
          (86, 12, 6, 11, 1), (114, 5, 6, 11, 2), (130, 10, 6, 11, 3), (146, 7, 6, 11, 0), (162, 12, 6, 11, 1)]


def speichern(name, a): return area_palette.speichern(ZIEL, name, a)
def zufall(*k):
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / float(0x1000000)


def seemaske(a):
    """Zusammenhaengende Wasserflaeche (von der Mitte des Sees aus); Schilf, Steine, Steg und Kahn bleiben draussen."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; s = a.sum(-1)
    nass = (b - r >= 2) & (g - b < 6) & (s > 135) & (s < 330); m = np.zeros((H, W), bool); st = [(280, 40)]
    while st:
        x, y = st.pop()
        if not (0 <= x < W and 0 <= y < H) or m[y, x] or not nass[y, x] or x < 150: continue
        m[y, x] = True; st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    for _ in range(2):                                                          # einzelne Pixel mitten im Wasser gehoeren dazu
        n = sum(np.roll(np.roll(m, dy, 0), dx, 1).astype(int) for dy in (-1, 0, 1) for dx in (-1, 0, 1)); m |= (n >= 7) & (s < 260)
    return m


def uferabstand(m, weit=14):
    """Abstand zum LAND (grosse zusammenhaengende Nicht-Wasser-Flaeche links); Steine im See zaehlen nicht."""
    land = ~m; k = np.zeros_like(land); st = [(0, 50)]
    while st:
        x, y = st.pop()
        if not (0 <= x < W and 0 <= y < H) or k[y, x] or not land[y, x]: continue
        k[y, x] = True; st += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    d = np.full((H, W), weit, float); n = k
    for i in range(weit):
        d[n & (d > i) & ~k] = np.minimum(d[n & (d > i) & ~k], i); n = weiter(n)
    d[k] = 0
    return d


def see(szene, m, d):
    """Dunkles Wasser: heller Saum am Ufer, nach aussen tiefer, darin unregelmaessige waagerechte Striche."""
    yy, xx = np.mgrid[:H, :W]; t = 2.75 + .85 * np.maximum(0, 1 - d / 11) ** 1.3 - .35 * np.clip((xx - 230) / 90, 0, 1)
    striche = np.zeros((H, W))
    for y in range(H):
        x = 150 - int(zufall(y, 1) * 9); k = 0
        while x < W:
            l = 3 + int(zufall(y, k, 2) * 8); v = zufall(y, k, 3); striche[y, max(0, x):x + l] = -1.05 if v < .20 else -.5 if v < .42 else .42 if v > .9 else 0; x += l; k += 1
    t = t + striche; i = np.clip(np.floor(t + (BAYER[yy % 4, xx % 4] - .5) * .5 + .25), 0, len(SEE) - 1).astype(int)
    szene[m] = np.array([rgb(c) for c in SEE], 'uint8')[i][m]


def wellen(m):
    blatt = leer(W, H * 4); kern = m & np.roll(m, 1, 1) & np.roll(m, -1, 1)
    for n in range(150):
        x, y, l, p = 152 + int(zufall(n, 11) * 166), 1 + int(zufall(n, 12) * 98), 4 + int(zufall(n, 13) * 7), n % 4
        for i in range(4):
            z = (i + p) % 4
            if z == 0: continue
            a, b, c = ((x + 2, x + l - 2, '#59606e'), (x, x + l, '#808898' if n % 3 == 0 else '#59606e'), (x + 2, x + l + 1, '#59606e'))[z - 1]
            for u in range(a, b):
                if 0 <= u < W and y < H and kern[y, u]: blatt[i * H + y, u] = voll(c)
    speichern('wellen.png', blatt)


def baeume(roh, szene):
    a = np.asarray(roh); blatt = leer(180, H * 4)
    for i in range(1, 4):
        g = a.copy(); beruehrt = np.zeros((H, W), bool)
        for x, y, hb, hoehe, p in TANNEN:
            z = (0, 1, 2, 1)[(i + p) % 4] if i else 0
            for k in range(hoehe):
                s = z if k < hoehe * .45 else min(z, 1) if k < hoehe * .8 else 0
                if not s: continue
                x0, x1 = max(0, x - hb), min(W, x + hb + 1); zeile = a[y + k, x0:x1].copy(); g[y + k, x0 + s:x1] = zeile[:x1 - x0 - s]; beruehrt[y + k, x0:x1] = True
        neu = mische(Image.fromarray(g)); anders = beruehrt & (neu != szene).any(-1); q = blatt[i * H:(i + 1) * H]
        q[anders[:, :180]] = np.dstack([neu, np.full((H, W), 255, 'uint8')])[:, :180][anders[:, :180]]
    speichern('baeume.png', blatt)


def kahn(szene, m):
    x, y, w, h = KAHN; k = szene[y:y + h, x:x + w]; boot = ~m[y:y + h, x:x + w]; blatt = leer(w, h * 2); q = blatt[h:]
    boot[:2, :1] = False
    runter = np.zeros_like(boot); runter[1:] = boot[:-1]
    q[boot & ~runter] = voll('#3e3e51'); farbe = np.roll(k, 1, 0); q[runter] = np.dstack([farbe, np.full((h, w), 255, 'uint8')])[runter]
    speichern('kahn.png', blatt)


def licht():
    blatt = leer(W, H * 3); F = [('#8b5b04', '#c79e05'), ('#c79e05', '#f8ca21'), ('#f8ca21', '#ffe469')]
    for i in range(3):
        for n, (x, y, w, h) in enumerate(FENSTER):
            a, b = F[(i + n) % 3]; q = blatt[i * H:(i + 1) * H]
            q[y:y + h, x:x + w] = voll(a); q[y + h - 1, x + (w - 1) // 2] = voll(b); q[y + h - 2, x + (w - 1) // 2] = voll(b)
            if w == 3: q[y:y + h - 1, x + 1] = voll(a); q[y, x + 1] = voll('#5a3c14')            # Fensterkreuz der Dachluke
    speichern('licht.png', blatt)


def rauch():
    """Ballen steigen, wachsen, treiben nach rechts und zerfallen im Raster; acht Bilder schliessen nahtlos."""
    blatt = leer(16 * 8, 26); yy, xx = np.mgrid[:26, :16]
    for i in range(8):
        q = blatt[:, i * 16:(i + 1) * 16]
        for n in range(4):
            t = (n + i / 8) / 4; cx = 2.5 + 9 * t ** 1.4 + np.sin((t * 2 + .2) * np.pi) * .9; cy = 24.5 - 22 * t; r = 1.1 + 2.7 * t; dicht = 1.45 - t * 1.2
            e = np.hypot((xx - cx) / r, (yy - cy) / (r * .85)); innen = e < 1
            sicht = innen & (dicht > BAYER[yy % 4, xx % 4]); hell = (xx - cx) + (yy - cy) < -r * .25
            q[sicht] = np.where(hell[..., None], voll('#b9b9b9' if t < .5 else '#929292'), voll('#7f7f7f' if t < .5 else '#686868'))[sicht]
    speichern('rauch.png', blatt)


def kleinteile():
    a = leer(44, 5)                                                              # Wasserring
    for i, (rx, ry) in enumerate(((.9, .5), (2.4, 1), (3.9, 1.6), (5.1, 2.1))):
        for w in np.linspace(0, 2 * np.pi, 80, endpoint=False):
            x, y = int(round(5 + rx * np.cos(w))), int(round(2 + ry * np.sin(w)))
            if i == 3 and (x + y) % 2: continue
            if 0 <= x < 11 and 0 <= y < 5: a[y, i * 11 + x] = voll('#808898' if y <= 2 and i < 3 else '#59606e')
    speichern('ring.png', a)
    a = leer(21, 7); yy, xx = np.mgrid[:7, :7]; e = np.hypot(xx - 3, yy - 3)
    for i, r in enumerate((2.6, 3.2, 3.8)):
        q = a[:, i * 7:(i + 1) * 7]; q[(e < r) & (.75 - e / r * .7 > BAYER[yy % 4, xx % 4])] = voll('#66a1a1'); q[e < 1.1] = voll('#a5b0c0'); q[3, 3] = voll('#ffffff')
    speichern('irrlicht.png', a)
    B = [['..n......', '..nn.....', '...nnn...', 'nnnnhnnm.', '...nnn...', '..nn.....', '..n......'], ['.........', '.nnn.....', '...nnn...', 'nnnnhnnm.', '...nnn...', '.nnn.....', '.........'],
         ['.........', '.........', '.nnnnn...', 'nnnnhnnm.', '.nnnnn...', '.........', '.........'], ['.........', '.nnn.....', '...nnn...', 'nnnnhnnm.', '...nnn...', '.nnn.....', '.........']]
    C = {'n': '#08060c', 'h': '#59606e', 'm': '#886c44'}; a = leer(36, 20)
    for i, z in enumerate(B):
        for y, r in enumerate(z):
            for x, c in enumerate(r):
                if c == '.': continue
                a[y, i * 9 + x] = voll(C[c])
                if (x + y) % 2 == 0: a[y + 13, i * 9 + x] = voll('#141414')
    speichern('kraehe.png', a)
    a = leer(128, 16)                                                            # Nebelschwaden: flach, nur Raster (nie dicht), nahtlos
    for cx, cy, l, d in ((16, 6, 22, 3), (48, 11, 26, 3), (84, 4, 24, 2), (112, 10, 20, 3)):
        for y in range(max(0, cy - d), min(16, cy + d + 1)):
            for x in range(cx - l, cx + l + 1):
                s = (1 - (abs(x - cx) / l) ** 1.5) * (1 - abs(y - cy) / (d + 1))
                if s * .5 > BAYER[y % 4, x % 4]: a[y, x % 128] = voll('#686868' if y < cy else '#59606e')
    speichern('nebel.png', a)


def main():
    roh = Image.open(os.path.join(HIER, 'quellen', 'gloomy-village', 'szene.png')).convert('RGB'); a = np.asarray(roh, int)
    szene = mische(roh); m = seemaske(a); see(szene, m, uferabstand(m)); speichern('szene.png', szene)
    rand = np.hstack([szene[:, :98][:, ::-1], szene[:, -98:][:, ::-1]]); speichern('rand.png', rand)
    wellen(m); baeume(roh, szene); kahn(szene, m); licht(); rauch(); kleinteile()
    if len(sys.argv) > 1: vorschau(sys.argv[1])


def vorschau(ordner):
    os.makedirs(ordner, exist_ok=True); L = lambda n: Image.open(os.path.join(ZIEL, n)).convert('RGBA')
    for i in range(4):
        k = L('szene.png')
        def leg(b, x, y): k.paste(b, (x, y), b)
        leg(L('wellen.png').crop((0, i * 100, 320, i * 100 + 100)), 0, 0); leg(L('baeume.png').crop((0, i * 100, 180, i * 100 + 100)), 0, 0)
        leg(L('kahn.png').crop((0, i % 2 * KAHN[3], KAHN[2], (i % 2 + 1) * KAHN[3])), KAHN[0], KAHN[1]); leg(L('licht.png').crop((0, i % 3 * 100, 320, i % 3 * 100 + 100)), 0, 0)
        for x, y in ((153, 38), (200, 38)): leg(L('rauch.png').crop((i * 32, 0, i * 32 + 16, 26)), x - 2, y - 26)
        leg(L('irrlicht.png').crop((i % 3 * 7, 0, i % 3 * 7 + 7, 7)), 80, 50); leg(L('ring.png').crop((i * 11, 0, i * 11 + 11, 5)), 240, 40); leg(L('kraehe.png').crop((i * 9, 0, i * 9 + 9, 20)), 100 + i * 8, 60); leg(L('nebel.png'), 60, 28)
        k.resize((1920, 600), 0).save(os.path.join(ordner, 'bild%d.png' % i))


if __name__ == '__main__':
    main()
