# -*- coding: utf-8 -*-
"""Sprites der sechs Puppets (Tokens von „Alice the Puppeteer Girl“ & Co.) aus ihren Kartenbildern ausschneiden — samt weißen Fäden.

Die Kartenkunst (`data/card-art/native/<Name>.png`, 76×51, ohne Alpha) ist stark verrauscht (2000+ Farben); jede Karte zeigt die
Puppe vor einem einfarbigen Bühnenvorhang (lila oder grün) zwischen Goldfransen (oben) und Bühnenboden (unten), dazu Deko an
eigenen Fäden (Noten, Herzen, Kürbisse, Funken …), die NICHT zur Puppe gehört.

Verfahren je Puppe (Einstellungen in PUPPEN):
1. Vorhang = Pixel mit dem Farbton des Vorhangs (Median der Randspalten oder fest `hc`, ±15°), Sättigung > 0,42, Helligkeit < 0,6;
   dazu die dunklen Falten (±20°, Sättigung > 0,25, Helligkeit < 0,3).
2. Figur = zusammenhängende Nicht-Vorhang-Fläche um den Startpunkt `seed`, nur im Kasten `box` (x0, y0, x1, y1, einschließlich);
   `weg` (Rechtecke) wird vorher ausgeschlossen (Deko, Fäden anderer Deko), `dazu` (Rechtecke) hinzugenommen; Goldfransen
   (Farbton 15–70°, Sättigung > 0,3) bis Zeile `fransen_bis` (Standard 8) und ab Zeile `fransen_ab` fallen weg.
   Löcher in der Figur (vom Kastenrand aus nicht erreichbar) gehören dazu.
3. Entrauschen: Vorhangpixel, die Fadenspalten und `flicken` (fremde Deko auf der Figur) IN der Figur bekommen die häufigste Figurfarbe ihrer Nachbarn; danach werden die Farben
   zusammengefasst (häufigste zuerst, alles im Abstand < `T` auf die häufigste Farbe der Gruppe).
4. Fäden: je Eintrag (x, y_bis) eine senkrechte Linie von Zeile 0 bis zum Haltepunkt y_bis, VOR der Figur (wie in der Kunst,
   wo die Fäden hell über Hut und Kleid laufen), Farbe = `FADEN`
   (die hellste Fadenfarbe der Kunst, aus der Karte von Clever Puppet Saras: (200, 196, 214)).
Ausgabe: src/<slug>.png (RGBA, binäres Alpha), auf Figur + Fäden beschnitten.

Aufruf:   python3 puppets_extract.py [slug …] [--vorschau <ordner>]
"""
import colorsys
import os
import sys
from collections import Counter, deque

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
KUNST = os.path.join(HIER, '..', '..', 'data', 'card-art', 'native')
FADEN = (200, 196, 214)

PUPPEN = {
    'clever-puppet-saras': dict(
        datei='Clever_Puppet_Saras', seed=(38, 25), box=(24, 4, 50, 38), T=30,
        weg=[], dazu=[],
        faeden=[(32, 28), (34, 6), (39, 13), (44, 19), (49, 14)],
    ),
    'creative-puppet-brammi': dict(
        datei='Creative_Puppet_Brammi', seed=(25, 25), box=(13, 8, 42, 37), T=30, fransen_bis=7, fransen_ab=37,
        weg=[(40, 5, 42, 13)], dazu=[],
        faeden=[(15, 16), (18, 10), (27, 9), (31, 8), (33, 8), (39, 24)],
    ),
    'destructive-puppet-shishi': dict(
        datei='Destructive_Puppet_Shishi', seed=(37, 27), box=(19, 9, 53, 39), T=30, fransen_ab=37,
        weg=[], dazu=[],
        faeden=[(24, 20), (29, 18), (32, 15), (38, 15), (45, 20), (48, 21)],
    ),
    'loving-puppet-pavi': dict(
        datei='Loving_Puppet_Pavi', seed=(37, 28), box=(10, 8, 48, 38), T=30, fransen_ab=37,
        weg=[(10, 26, 14, 32), (12, 17, 12, 25), (12, 8, 12, 10)], dazu=[], flicken=[(19, 11, 22, 14)],
        faeden=[(17, 19), (30, 20), (37, 10), (44, 20), (46, 29)],
    ),
    'lucky-puppet-laki': dict(
        datei='Lucky_Puppet_Laki', seed=(38, 25), box=(29, 10, 49, 38), T=30, hc=254, fransen_ab=37,
        weg=[], dazu=[],
        faeden=[(31, 23), (33, 12), (36, 15), (44, 21)],
    ),
    'preserving-puppet-vinny': dict(
        datei='Preserving_Puppet_Vinny', seed=(37, 26), box=(22, 9, 50, 36), T=30, fransen_ab=36,
        weg=[], dazu=[],
        faeden=[(26, 18), (32, 20), (34, 13), (37, 10), (39, 14), (44, 21), (46, 23)],
    ),
}


def hsv_feld(a):
    h, w = a.shape[:2]
    return np.array([[colorsys.rgb_to_hsv(*(a[y, x] / 255.0)) for x in range(w)] for y in range(h)])


def vorhang(a, hsv, hc=None):
    if hc is None:
        pr = np.concatenate([hsv[8:35, 0:4].reshape(-1, 3), hsv[8:35, 72:76].reshape(-1, 3)])
        hc = np.median(pr[:, 0])
    else:
        hc = hc / 360.0
    dh = np.abs(((hsv[..., 0] - hc + 0.5) % 1) - 0.5) * 360
    return ((dh < 15) & (hsv[..., 1] > 0.42) & (hsv[..., 2] < 0.6)) | ((dh < 20) & (hsv[..., 1] > 0.25) & (hsv[..., 2] < 0.3))


def rechtecke(h, w, liste):
    m = np.zeros((h, w), bool)
    for x0, y0, x1, y1 in liste:
        m[y0:y1 + 1, x0:x1 + 1] = True
    return m


def flut(frei, seed):
    h, w = frei.shape
    seen = np.zeros_like(frei)
    x, y = seed
    if not frei[y, x]:
        raise ValueError(f'Startpunkt {seed} liegt nicht auf der Figur')
    q = deque([(y, x)])
    seen[y, x] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            Y, X = y + dy, x + dx
            if 0 <= Y < h and 0 <= X < w and frei[Y, X] and not seen[Y, X]:
                seen[Y, X] = True
                q.append((Y, X))
    return seen


def loecher_fuellen(m, box):
    x0, y0, x1, y1 = box
    aussen = np.zeros_like(m)
    h, w = m.shape
    q = deque()
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if (x in (x0, x1) or y in (y0, y1)) and not m[y, x]:
                aussen[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            Y, X = y + dy, x + dx
            if y0 <= Y <= y1 and x0 <= X <= x1 and not m[Y, X] and not aussen[Y, X]:
                aussen[Y, X] = True
                q.append((Y, X))
    innen = np.zeros_like(m)
    innen[y0:y1 + 1, x0:x1 + 1] = ~aussen[y0:y1 + 1, x0:x1 + 1]
    return m | innen


def zusammenfassen(farben, T):
    zahl = Counter(farben)
    reps = []
    abbild = {}
    for c, _ in zahl.most_common():
        for r in reps:
            if sum((int(c[i]) - int(r[i])) ** 2 for i in range(3)) < T * T:
                abbild[c] = r
                break
        else:
            reps.append(c)
            abbild[c] = c
    return abbild


def ausschneiden(slug):
    p = PUPPEN[slug]
    a = np.array(Image.open(os.path.join(KUNST, p['datei'] + '.png')).convert('RGB')).astype(int)
    h, w = a.shape[:2]
    hsv = hsv_feld(a)
    vor = vorhang(a, hsv, p.get('hc'))
    kasten = rechtecke(h, w, [p['box']])
    dh = hsv[..., 0] * 360
    zeile = np.arange(h)[:, None]
    fransen = ((zeile <= p.get('fransen_bis', 8)) | (zeile >= p.get('fransen_ab', 99))) & (dh >= 15) & (dh <= 70) & (hsv[..., 1] > 0.3)
    frei = kasten & ~vor & ~fransen & ~rechtecke(h, w, p['weg'])
    fig = flut(frei, p['seed']) | (rechtecke(h, w, p['dazu']) & kasten)
    fig = loecher_fuellen(fig, p['box'])
    # Entrauschen: Vorhangpixel in der Figur → häufigste Figurfarbe der Nachbarn (mehrere Durchgänge)
    rgb = a.copy()
    offen = fig & (vor | rechtecke(h, w, p.get('flicken', [])))
    for x, y_bis in p['faeden']:                               # Fadenpixel über der Figur: erst Figur darunter ergänzen
        offen[:y_bis + 1, x] |= fig[:y_bis + 1, x]
    for _ in range(4):
        neu = offen.copy()
        for y, x in zip(*np.nonzero(offen)):
            nb = [tuple(rgb[Y, X]) for Y, X in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1), (y - 1, x - 1), (y - 1, x + 1),
                                                (y + 1, x - 1), (y + 1, x + 1))
                  if 0 <= Y < h and 0 <= X < w and fig[Y, X] and not offen[Y, X]]
            if nb:
                rgb[y, x] = Counter(nb).most_common(1)[0][0]
                neu[y, x] = False
        offen = neu
    abbild = zusammenfassen([tuple(rgb[y, x]) for y, x in zip(*np.nonzero(fig))], p['T'])
    out = np.zeros((h, w, 4), np.uint8)
    for y, x in zip(*np.nonzero(fig)):
        out[y, x, :3] = abbild[tuple(rgb[y, x])]
        out[y, x, 3] = 255
    for x, y_bis in p['faeden']:                               # Fäden liegen VOR der Figur (wie in der Kunst)
        for y in range(0, y_bis + 1):
            out[y, x] = (*FADEN, 255)
    ys, xs = np.nonzero(out[..., 3])
    out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    farben = len({tuple(c) for c in out[out[..., 3] > 0][:, :3]})
    print(f'{slug}: {out.shape[1]}×{out.shape[0]}, {farben} Farben, Ausschnitt x {xs.min()}–{xs.max()}, y {ys.min()}–{ys.max()}')
    return out


if __name__ == '__main__':
    args = sys.argv[1:]
    vorschau = None
    if '--vorschau' in args:
        i = args.index('--vorschau')
        vorschau = args[i + 1]
        del args[i:i + 2]
    for slug in (args or list(PUPPEN)):
        spr = ausschneiden(slug)
        Image.fromarray(spr).save(os.path.join(HIER, 'src', slug + '.png'))
        if vorschau:
            os.makedirs(vorschau, exist_ok=True)
            im = Image.fromarray(spr)
            bg = Image.new('RGBA', im.size, (40, 30, 70, 255))
            bg.alpha_composite(im)
            bg.resize((im.width * 12, im.height * 12), 0).save(os.path.join(vorschau, slug + '.png'))
