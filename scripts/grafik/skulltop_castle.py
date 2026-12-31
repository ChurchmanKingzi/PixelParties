#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Skulltop Castle" backen (public/areas/skulltop-castle/*.png).

Aufruf:  python3 scripts/grafik/skulltop_castle.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/Skulltop_Castle.png, 76x51) in doppelter Aufloesung und zu den Seiten fortgesetzt. Die Vorlagen liegen in
quellen/skulltop-castle/ und kommen von PixelLab (zum Backen ist PixelLab NICHT noetig). So entstanden sie (Rezept fuer weitere Areas, rund 230 Generierungen
samt Fehlversuchen; Schnittstelle: arcade/moe-wars/tools/pixellab.py, Schluessel in der Cloud-Umgebung „pixelparties"):
  1. Entwurf: Kartenbild 2x vergroessert auf 320x100 gelegt, Seiten mit ausgeschnittenen Bergen der Karte besetzt, Raender nur Schnee.
  2. `aendern` (/edit-images-v2, 320x100, no_background False): „Redraw this blown-up low-resolution scene as finely detailed native pixel art, keeping the exact same
     composition …". Mehrere Startwerte; das haelt Aufbau und Farben der Karte ein (/generate-image-v2 verschiebt sie, /inpaint-v3 verlangt Tarif 2).
  3. Zweiter Durchgang nur fuer die Landschaft („Keep the castle … exactly as they are"): verschiedene Berge, Tannen, gefrorener Bach -> szene.png, rand.png.
  4. `bewegen` (/animate-with-text-v3, 8 Bilder, Anfang = Ende) auf kleine Ausschnitte: fahnen.png (80x48 ab [120, 0]), boee-a/b/c.png (64x40, Schneeboeen an drei Gipfeln).
     Hier werden daraus nur die bewegten Pixel genommen, damit Mauern und Berge stillstehen.

Farben: Die Karte ist fliederblau, solche Toene hat data/palette.json nicht. `mische` waehlt darum je Farbe das beste Palettenpaar mit Bayer-Raster (Mischung in
linearem Licht, Strafe fuer kontrastreiche Paare: ruhiger Schnee, gerasterte Schatten). Alles deckend, jede Farbe aus der Palette (`speichern` prueft).

Ebenen (Komponente `SkulltopCastleOverlay` in public/app-areas.jsx):
  szene.png   320x100  Versatzstueck (deckend), Fahnen in Ruhestellung
  rand.png    196x100  zwei Landschaftsstuecke 98x100 fuer sehr breite Bretter: links neben, rechts neben der Szene
  fahnen.png  FAHNEN-Kasten x 8 Bilder nebeneinander
  boee-*.png  64x40 x 8 Bilder nebeneinander
  bach.png    320x100 x 4 Bilder untereinander: Glanz, der ueber das Eis der Baeche zieht
  mulden.png  MULDEN-Kasten x 4 Bilder untereinander: arkanes Leuchten in den beiden Mulden des Plateaus
  vogel.png   9x20 x 4 Bilder: Vogel mit seinem Schatten auf dem Schnee
  funkel.png  5x5 x 3 Bilder, nebel.png 128x14 treibender Pulverschnee (wiederholbar)
Wer Orte aendert, zieht die Konstanten der Komponente nach (das Skript druckt sie aus).
"""
import json, os, sys
import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.join(HIER, '..', '..')
QUELLE = os.path.join(HIER, 'quellen', 'skulltop-castle')
ZIEL = os.path.join(WURZEL, 'public', 'areas', 'skulltop-castle')
PALETTE = {c['hex'].lower() for c in json.load(open(os.path.join(WURZEL, 'data', 'palette.json'), encoding='utf-8'))['farben']}
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16

# Palettenfarben, aus denen die Szene gemischt wird: Schnee/Flieder/Blau, Mauergrau, Gold, Fahnenblau
SCHNEE = ['#ffffff', '#f1e5fa', '#e5edfa', '#d2d2db', '#d6bbf1', '#d6b3f9', '#b4cff8', '#b3d8f9', '#9ba3ca', '#a5b0c0', '#89abdc', '#b38ed7', '#8066b2', '#7e7d9b',
          '#4e77ca', '#405f8c', '#2f539d', '#2b457e', '#223962', '#14285a', '#1a1a2e']
STEIN = ['#e6e6e6', '#b9b9b9', '#a8a8a8', '#929292', '#7f7f7f', '#686868', '#535353', '#3e3e51', '#282834', '#141414', '#808898', '#59606e']
GOLD = ['#f8ca21', '#ffe469', '#fbe181', '#c79e05', '#a87c00', '#8b5b04', '#5a3c14']
FAHNE = ['#0351c9', '#02398c', '#3866f0']
FARBEN = [h for h in SCHNEE + STEIN + GOLD + FAHNE if h in PALETTE]

FAHNEN_AB = (120, 0)                                   # Ort des Ausschnitts fahnen.png in der Szene
BOEEN = {'boee-a': (4, 0), 'boee-b': (56, 0), 'boee-c': (184, 2)}
MULDEN = (114, 68, 76, 24)                             # x, y, Breite, Hoehe des Kastens um beide Mulden


def rgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def lin(c):
    c = np.asarray(c, float) / 255
    return np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
def srgb(l): return 255 * np.where(l > .0031308, 1.055 * np.power(np.maximum(l, 0), 1 / 2.4) - .055, l * 12.92)
def lab(c):
    x = lin(c) @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.95047, 1, 1.08883])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def mischungen(w=0.22):
    """Alle Mischungen zweier Farben (0, 25, 50 %) mit Lab-Wert und Strafe fuer Kontrast."""
    K = np.array([rgb(h) for h in FARBEN], float); L = lab(K); M, I, S = [], [], []
    for i in range(len(K)):
        for j in range(len(K)):
            for r in (0, .25, .5):
                if (r == 0) != (i == j) or (r == .5 and i > j): continue
                d = L[i] - L[j]
                M.append(lab(srgb(lin(K[i]) * (1 - r) + lin(K[j]) * r))); I.append((i, j, r))
                S.append(w * (2 * d[0] ** 2 + .35 * (d[1] ** 2 + d[2] ** 2)) * 4 * r * (1 - r))
    return K, np.array(M), I, np.array(S)
MISCH = mischungen()


def mische(bild, x0=0, y0=0):
    """Bild -> Palettenfarben. x0/y0: Lage in der Szene, damit das Raster ueberall gleich liegt (stehende Pixel bleiben in Animationen stehen)."""
    a = np.asarray(bild.convert('RGB'), float)
    a = np.clip(a + np.array([13, 13, 0]) * np.minimum(1.15, a.mean(-1, keepdims=True) / 229) ** 5, 0, 255)      # Schnee einen Hauch heller: ruhige Flaechen
    K, M, I, S = MISCH; h, w = a.shape[:2]
    u, inv = np.unique(a.reshape(-1, 3).round(), axis=0, return_inverse=True); L = lab(u); b = np.empty(len(u), int)
    for s in range(0, len(u), 400): b[s:s + 400] = (((L[s:s + 400, None] - M) ** 2).sum(-1) + S).argmin(1)
    b = b[inv.reshape(-1)].reshape(h, w); ij = np.array([x[:2] for x in I]); r = np.array([x[2] for x in I])
    yy, xx = np.mgrid[:h, :w]
    return K[np.where(r[b] > BAYER[(yy + y0) % 4, (xx + x0) % 4], ij[b, 1], ij[b, 0])].astype('uint8')


def speichern(name, a):
    """RGBA-Feld speichern; Alpha nur 0/255, jede Farbe aus der Palette."""
    a = np.asarray(a, 'uint8')
    if a.shape[2] == 3: a = np.dstack([a, np.full(a.shape[:2], 255, 'uint8')])
    assert set(np.unique(a[..., 3])) <= {0, 255}, name
    fremd = {'#%02x%02x%02x' % tuple(c) for c in np.unique(a[a[..., 3] > 0][:, :3], axis=0)} - PALETTE
    assert not fremd, (name, fremd)
    a = a.copy(); a[a[..., 3] == 0] = 0
    Image.fromarray(a, 'RGBA').save(os.path.join(ZIEL, name), optimize=True)
    return a


def bilder(name, n=8):
    b = Image.open(os.path.join(QUELLE, name + '.png')).convert('RGB'); w = b.width // n
    return [b.crop((i * w, 0, (i + 1) * w, b.height)) for i in range(n)]
def leer(w, h): return np.zeros((h, w, 4), 'uint8')
def weiter(m):
    """Maske um einen Pixel ausdehnen."""
    r = m.copy(); r[1:] |= m[:-1]; r[:-1] |= m[1:]; r[:, 1:] |= m[:, :-1]; r[:, :-1] |= m[:, 1:]
    return r


def fahnen(szene_roh):
    F = [np.asarray(b, int) for b in bilder('fahnen')]; h, w = F[0].shape[:2]
    blau = lambda a: (a[..., 2] - a[..., 0] > 95) & (a[..., 2] > 100)
    U = np.zeros((h, w), bool)
    for f in F: U |= blau(f)
    U[40:] = False
    for f in F: U |= weiter(weiter(U)) & (np.abs(f - F[0]).sum(-1) > 60)
    U = weiter(U); ys, xs = np.where(U); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    # Stehende Pixel exakt aus der Szene, damit am Rand der Maske nichts springt
    basis = np.asarray(szene_roh.crop((FAHNEN_AB[0], FAHNEN_AB[1], FAHNEN_AB[0] + w, FAHNEN_AB[1] + h)), int); blatt = leer((x1 - x0) * 8, y1 - y0)
    for i, f in enumerate(F):
        g = np.where((np.abs(f - basis).sum(-1) > 36)[..., None], f, basis)
        p = mische(Image.fromarray(g.astype('uint8')), *FAHNEN_AB)
        q = np.dstack([p, np.where(U, 255, 0)]).astype('uint8'); blatt[:, i * (x1 - x0):(i + 1) * (x1 - x0)] = q[y0:y1, x0:x1]
    speichern('fahnen.png', blatt)
    print('SK_FAHNEN = [%d, %d, %d, %d]' % (FAHNEN_AB[0] + x0, FAHNEN_AB[1] + y0, x1 - x0, y1 - y0))


def boeen():
    for n, (x, y) in BOEEN.items():
        F = [np.asarray(b, int) for b in bilder(n)]; h, w = F[0].shape[:2]; blatt = leer(w * 8, h)
        for i, f in enumerate(F):
            heller = f.min(-1) - F[0].min(-1); m = (heller > 14) & (f.min(-1) > 214)
            if i == 0: m[:] = False
            c = np.where((f.min(-1) > 236)[..., None], rgb('#ffffff'), rgb('#e5edfa'))
            rand = weiter(m) & ~m & (np.roll(m, 1, 0) | np.roll(m, 1, 1))                  # rechts/unten ein kuehler Saum: die Boee hebt sich auch vom Schnee ab
            blatt[:, i * w:(i + 1) * w][rand] = rgb('#b4cff8') + [255]
            blatt[:, i * w:(i + 1) * w][m] = np.dstack([c, np.full((h, w), 255)])[m]
        speichern(n + '.png', blatt); print(n, (x, y))


def bach(szene_roh):
    a = np.asarray(szene_roh, int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    eis = (g - r > 12) & (g > 165); eis[:, 100:206] &= False
    nachbarn = sum(np.roll(np.roll(eis, dy, 0), dx, 1).astype(int) for dy in (-1, 0, 1) for dx in (-1, 0, 1)); eis &= nachbarn >= 4
    h, w = eis.shape; yy, xx = np.mgrid[:h, :w]; blatt = leer(w, h * 4)
    for i in range(4):
        p = (xx + yy * 2 - i * 7) % 28; q = blatt[i * h:(i + 1) * h]
        q[eis & (p < 5)] = rgb('#ffffff') + [255]; q[eis & ((p == 5) | (p == 27))] = rgb('#b3d8f9') + [255]; q[eis & (p > 5) & (p < 9)] = rgb('#66b6ff') + [255]
    speichern('bach.png', blatt); print('Bach:', int(eis.sum()), 'Pixel')


def mulden(szene_roh):
    x0, y0, w, h = MULDEN; a = np.asarray(szene_roh.crop((x0, y0, x0 + w, y0 + h)), int)
    dunkel = (a[..., 2] - a[..., 0] > 38) & (a.sum(-1) < 262)
    yy, xx = np.mgrid[:h, :w]; blatt = leer(w, h * 4); X, Y = xx + x0, yy + y0
    links = dunkel & (X >= 115) & (X <= 130) & (Y >= 69) & (Y <= 80) & ~((X > 121) & (Y < 70)); rechts = dunkel & (X >= 173) & (X <= 187) & (Y >= 71) & (Y <= 91)
    L = np.full((h, w), -1.0)
    for m, (cx, cy), (rx, ry) in ((links, (122, 75), (7, 6)), (rechts, (180, 77), (7, 10))):
        L = np.where(m, np.maximum(0, 1 - np.hypot((X - cx) / rx, (Y - cy) / ry)), L)
    R = ['#02398c', '#0351c9', '#3866f0', '#66b6ff', '#b3d8f9']
    for i, k in enumerate((.3, .55, .85, .55)):
        s = L * k * 5.2 - .3; t = np.floor(s + BAYER[Y % 4, X % 4]).astype(int); q = blatt[i * h:(i + 1) * h]
        for j, f in enumerate(R): q[(L >= 0) & (np.minimum(t, 5) == j + 1)] = rgb(f) + [255]
    speichern('mulden.png', blatt); print('Mulden:', int(links.sum()), int(rechts.sum()))


def vogel():
    """Kleiner Vogel von oben, fliegt nach rechts, vier Fluegelstellungen; 13 Pixel darunter sein Schatten auf dem Schnee."""
    B = [['..n......', '..mn.....', '...mnn...', 'nnmmhhmn.', '...mnn...', '..mn.....', '..n......'],
         ['.........', '.mmn.....', '...mnn...', 'nnmmhhmn.', '...mnn...', '.mmn.....', '.........'],
         ['.........', '.........', '.mmmnn...', 'nnmmhhmn.', '.mmmnn...', '.........', '.........'],
         ['.........', '.mmn.....', '...mnn...', 'nnmmhhmn.', '...mnn...', '.mmn.....', '.........']]
    C = {'n': '#14285a', 'm': '#2f539d', 'h': '#89abdc'}; a = leer(36, 20)
    for i, z in enumerate(B):
        for y, r in enumerate(z):
            for x, c in enumerate(r):
                if c == '.': continue
                a[y, i * 9 + x] = rgb(C[c]) + [255]; a[y + 13, i * 9 + x] = rgb('#9ba3ca') + [255]
    speichern('vogel.png', a)


def kleinteile():
    a = leer(15, 5); W, H, D = rgb('#ffffff') + [255], rgb('#b3d8f9') + [255], rgb('#66b6ff') + [255]
    a[2, 2] = W
    for d in (-1, 1): a[2 + d, 7] = a[2, 7 + d] = W; a[2 + 2 * d, 7] = a[2, 7 + 2 * d] = D
    a[2, 7] = W; a[2, 12] = W
    for d in (-1, 1): a[2 + d, 12 + d] = a[2 + d, 12 - d] = H; a[2 + d, 12] = a[2, 12 + d] = D
    speichern('funkel.png', a)
    # Pulverschnee: flache Schwaden aus drei Lagen, Enden ausgerastert; laeuft nahtlos um
    a = leer(128, 14)
    for cx, cy, l, d in ((14, 4, 13, 1), (40, 9, 18, 2), (74, 3, 15, 1), (98, 11, 16, 2), (118, 6, 9, 1), (60, 12, 9, 1)):
        for y in range(cy - d, cy + d + 1):
            for x in range(cx - l, cx + l + 1):
                s = 1 - abs(x - cx) / l - abs(y - cy) / (d + 1) * .5
                if s * 1.1 > BAYER[y % 4, x % 4]: a[y, x % 128] = rgb('#ffffff' if y <= cy - d + 1 and s > .3 else '#e5edfa' if y <= cy else '#b4cff8') + [255]
    speichern('nebel.png', a)


def main():
    os.makedirs(ZIEL, exist_ok=True)
    roh = Image.open(os.path.join(QUELLE, 'szene.png')).convert('RGB')
    speichern('szene.png', mische(roh))
    r = Image.open(os.path.join(QUELLE, 'rand.png')).convert('RGB')
    speichern('rand.png', np.hstack([mische(r.crop((0, 0, 98, 100)), 320 - 98), mische(r.crop((98, 0, 196, 100)))]))
    fahnen(roh); boeen(); bach(roh); mulden(roh); vogel(); kleinteile()
    if len(sys.argv) > 1: vorschau(sys.argv[1])


def vorschau(ordner):
    os.makedirs(ordner, exist_ok=True); lade = lambda n: Image.open(os.path.join(ZIEL, n)).convert('RGBA')
    s = lade('szene.png'); m = lade('mulden.png'); b = lade('bach.png')
    for i in range(4):
        k = s.copy(); t = b.crop((0, i * 100, 320, i * 100 + 100)); k.paste(t, (0, 0), t); h = MULDEN[3]; t = m.crop((0, i * h, MULDEN[2], i * h + h)); k.paste(t, MULDEN[:2], t)
        for n, (x, y) in BOEEN.items(): t = lade(n + '.png').crop(((i + 1) * 64, 0, (i + 2) * 64, 40)); k.paste(t, (x, y), t)
        k.resize((1280, 400), 0).save(os.path.join(ordner, 'bild%d.png' % i))


if __name__ == '__main__':
    main()
