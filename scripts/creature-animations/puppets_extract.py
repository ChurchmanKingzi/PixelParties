# -*- coding: utf-8 -*-
"""Sprites der sechs Puppets (Tokens von „Alice the Puppeteer Girl“ & Co.) aus ihren Kartenbildern ausschneiden — samt Fäden.

Die Kartenkunst (`data/card-art/native/<Name>.png`, 76×51, ohne Alpha) ist stark verrauscht (2000+ Farben); jede Karte zeigt die
Puppe vor einem einfarbigen Bühnenvorhang (lila oder grün) zwischen Goldfransen (oben) und Bühnenboden (unten), dazu Deko an
eigenen Fäden (Noten, Herzen, Kürbisse, Funken …), die NICHT zur Puppe gehört.

Die Fäden sind absichtlich gedithert: jede Fadenspalte wechselt Zeile für Zeile zwischen einer hellen und einer dunklen Farbe
(über dem lila Vorhang z. B. (136,128,166)/(111,104,140)); über Hut, Kleid oder Körper ist der Faden halbdurchsichtig eingemischt.
Dieses Muster bleibt erhalten (Spielgestalter: „Die Fäden sollten NICHT als weiße Linien übermalt werden“).

Verfahren je Puppe (Einstellungen in PUPPEN):
1. Vorhang = Pixel mit dem Farbton des Vorhangs (Median der Randspalten oder fest `hc`, ±15°), Sättigung > 0,42, Helligkeit < 0,6;
   dazu die dunklen Falten (±20°, Sättigung > 0,25, Helligkeit < 0,3).
2. Fäden: `faeden` = (x, y_bis) je Faden der Puppe — Spalte x von Zeile 0 bis zum Haltepunkt y_bis.
3. Figur = zusammenhängende Fläche aus Nicht-Vorhang-Pixeln um den Startpunkt `seed`, nur im Kasten `box` (x0, y0, x1, y1,
   einschließlich); `weg` (Rechtecke) wird vorher ausgeschlossen (Deko, Fäden der Deko), `dazu` (Rechtecke) hinzugenommen;
   Goldfransen (Farbton 15–70°, Sättigung > 0,3) bis Zeile `fransen_bis` (Standard 8) und ab Zeile `fransen_ab` fallen weg.
   Löcher in der Figur (vom Kastenrand aus nicht erreichbar) gehören dazu. Danach fallen die Fadenpixel wieder heraus (sonst
   hängen „halbe Fäden“ als Figurteil dran) — außer sie haben links UND rechts Figur: dann liegt der Faden über der Figur und
   das Pixel gehört mit seiner eingemischten Kunstfarbe zur Figur.
4. Entrauschen: Vorhangpixel und `flicken` (fremde Deko auf der Figur) IN der Figur bekommen die häufigste Figurfarbe ihrer
   Nachbarn; danach werden die Figurfarben zusammengefasst (häufigste zuerst, alles im Abstand < `T` auf die häufigste Farbe der
   Gruppe).
5. Die übrigen Fadenpixel (frei vor dem Vorhang, über Fransen oder Deko) bekommen das Dither-Muster ihres Fadens: hell/dunkel
   im Zeilenwechsel, Farben und Phase aus den sauberen Fadenpixeln der Spalte (häufigste helle bzw. dunkle Farbe).
Ausgabe: src/<slug>.png (RGBA, binäres Alpha), auf Figur + Fäden beschnitten. `ausschneiden()` liefert dazu die Fäden in
Sprite-Koordinaten (für die Animation: puppets.py).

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

PUPPEN = {
    'clever-puppet-saras': dict(
        datei='Clever_Puppet_Saras', seed=(38, 25), box=(24, 4, 50, 38), T=30,
        faeden=[(32, 28), (34, 6), (39, 13), (44, 24), (49, 14)],
    ),
    'creative-puppet-brammi': dict(
        datei='Creative_Puppet_Brammi', seed=(25, 25), box=(13, 8, 42, 37), T=30, fransen_bis=7, fransen_ab=37,
        weg=[(40, 5, 42, 13)],
        faeden=[(15, 31), (18, 10), (20, 10), (27, 9), (31, 8), (33, 30), (35, 10), (39, 24)],
    ),
    'destructive-puppet-shishi': dict(
        datei='Destructive_Puppet_Shishi', seed=(37, 27), box=(19, 9, 53, 39), T=30, fransen_ab=37,
        faeden=[(24, 20), (29, 26), (32, 15), (38, 15), (45, 26), (48, 21)],
    ),
    'loving-puppet-pavi': dict(
        datei='Loving_Puppet_Pavi', seed=(37, 28), box=(10, 8, 48, 38), T=30, fransen_ab=37,
        weg=[(10, 26, 14, 32), (12, 17, 12, 25), (12, 8, 12, 10)], flicken=[(19, 11, 22, 14)],
        faeden=[(17, 19), (30, 20), (37, 14), (44, 35), (46, 22)],
    ),
    'lucky-puppet-laki': dict(
        datei='Lucky_Puppet_Laki', seed=(38, 25), box=(29, 10, 49, 38), T=30, hc=254, fransen_ab=37,
        faeden=[(31, 23), (33, 12), (36, 15), (44, 33), (45, 28)],
    ),
    'preserving-puppet-vinny': dict(
        datei='Preserving_Puppet_Vinny', seed=(37, 26), box=(22, 9, 50, 36), T=30, fransen_ab=36,
        faeden=[(26, 18), (32, 20), (34, 13), (37, 10), (39, 14), (44, 29), (46, 23)],
    ),
}


def hsv_feld(a):
    h, w = a.shape[:2]
    return np.array([[colorsys.rgb_to_hsv(*(a[y, x] / 255.0)) for x in range(w)] for y in range(h)])


def vorhang_ton(hsv, hc=None):
    if hc is not None:
        return hc / 360.0
    pr = np.concatenate([hsv[8:35, 0:4].reshape(-1, 3), hsv[8:35, 72:76].reshape(-1, 3)])
    return float(np.median(pr[:, 0]))


def tonabstand(hsv, hc):
    return np.abs(((hsv[..., 0] - hc + 0.5) % 1) - 0.5) * 360


def vorhang(hsv, hc):
    dh = tonabstand(hsv, hc)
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


def loecher_fuellen(m, box, sperre):
    """Vom Kastenrand aus nicht erreichbare Pixel gehören zur Figur, außer `sperre`."""
    x0, y0, x1, y1 = box
    aussen = np.zeros_like(m)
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
    return m | (innen & ~sperre)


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


def lum(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def faden_muster(a, hsv, hc, x, y_bis, fig):
    """Helle/dunkle Farbe und Phase eines Fadens aus seinen sauberen Pixeln (frei vor dem Vorhang)."""
    dh = tonabstand(hsv, hc)
    sauber = [y for y in range(0, y_bis + 1)
              if not fig[y, x] and hsv[y, x, 1] < 0.3 and hsv[y, x, 2] > 0.35 and dh[y, x] < 40]
    if len(sauber) < 3:
        raise ValueError(f'Faden in Spalte {x}: zu wenige saubere Pixel')
    werte = [(y, tuple(int(v) for v in a[y, x])) for y in sauber]
    mitte = np.median([lum(c) for _, c in werte])
    hell = [(y, c) for y, c in werte if lum(c) > mitte]
    dunkel = [(y, c) for y, c in werte if lum(c) <= mitte]
    L = Counter(c for _, c in hell).most_common(1)[0][0]
    D = Counter(c for _, c in dunkel).most_common(1)[0][0]
    phase = Counter(y % 2 for y, _ in hell).most_common(1)[0][0]  # helle Zeilen: y % 2 == phase
    return L, D, phase


def ausschneiden(slug):
    p = PUPPEN[slug]
    a = np.array(Image.open(os.path.join(KUNST, p['datei'] + '.png')).convert('RGB')).astype(int)
    h, w = a.shape[:2]
    hsv = hsv_feld(a)
    hc = vorhang_ton(hsv, p.get('hc'))
    vor = vorhang(hsv, hc)
    faden = np.zeros((h, w), bool)
    for x, y_bis in p['faeden']:
        faden[:y_bis + 1, x] = True
    kasten = rechtecke(h, w, [p['box']])
    dh = hsv[..., 0] * 360
    zeile = np.arange(h)[:, None]
    fransen = ((zeile <= p.get('fransen_bis', 8)) | (zeile >= p.get('fransen_ab', 99))) & (dh >= 15) & (dh <= 70) & (hsv[..., 1] > 0.3)
    frei = kasten & ~vor & ~fransen & ~rechtecke(h, w, p.get('weg', []))
    fig = flut(frei, p['seed']) | (rechtecke(h, w, p.get('dazu', [])) & kasten)
    fig = loecher_fuellen(fig, p['box'], np.zeros_like(fig))
    # Fadenpixel: nur wer links UND rechts Figur (kein Faden) hat, liegt über der Figur (eingemischte Kunstfarbe gehört zur
    # Figur); alle anderen sind freier Faden und werden unten im Dither-Muster gezeichnet
    koerper = fig & ~faden
    ueber = faden & np.roll(koerper, 1, axis=1) & np.roll(koerper, -1, axis=1) & kasten
    fig = (fig & ~faden) | ueber
    # Entrauschen
    rgb = a.copy()
    offen = fig & (vor | rechtecke(h, w, p.get('flicken', []))) & ~ueber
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
    # Fäden im Dither-Muster (wo sie nicht über der Figur liegen)
    muster = []
    for x, y_bis in p['faeden']:
        L, D, ph = faden_muster(a, hsv, hc, x, y_bis, fig)
        muster.append((x, y_bis, L, D, ph))
        for y in range(0, y_bis + 1):
            if not fig[y, x]:
                out[y, x] = (*(L if y % 2 == ph else D), 255)
    ys, xs = np.nonzero(out[..., 3])
    ox, oy = int(xs.min()), int(ys.min())
    out = out[oy:ys.max() + 1, ox:xs.max() + 1]
    farben = len({tuple(c) for c in out[out[..., 3] > 0][:, :3]})
    print(f'{slug}: {out.shape[1]}×{out.shape[0]}, {farben} Farben, Ausschnitt x {ox}–{xs.max()}, y {oy}–{ys.max()}')
    faeden = [dict(x=x - ox, y_bis=y_bis - oy, hell=L, dunkel=D, phase=(ph - oy) % 2) for x, y_bis, L, D, ph in muster]
    return out, faeden, (ox, oy)


if __name__ == '__main__':
    args = sys.argv[1:]
    vorschau = None
    if '--vorschau' in args:
        i = args.index('--vorschau')
        vorschau = args[i + 1]
        del args[i:i + 2]
    for slug in (args or list(PUPPEN)):
        spr, _, _ = ausschneiden(slug)
        Image.fromarray(spr).save(os.path.join(HIER, 'src', slug + '.png'))
        if vorschau:
            os.makedirs(vorschau, exist_ok=True)
            im = Image.fromarray(spr)
            bg = Image.new('RGBA', im.size, (40, 30, 70, 255))
            bg.alpha_composite(im)
            bg.resize((im.width * 12, im.height * 12), 0).save(os.path.join(vorschau, slug + '.png'))
