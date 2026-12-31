# -*- coding: utf-8 -*-
"""MOE Wars: Kulisse und Effekte backen (Erde tief unten, fliegende Inseln mit Wurzeln und Ranken, Wolken, Herzen, Flammen, Explosion).

    python3 arcade/moe-wars/tools/umwelt.py             → arcade/moe-wars/sprites/*.png + *.json

Alles in den 256 Farben von data/palette.json, Übergänge per Bayer-Raster statt Alpha. Jede Kulisse gibt es in zwei Fassungen: `tag`
(blauer Himmel der MOE-Karten) und `pink` (Marys Himmel, pastellig).

Woher was stammt (Originale des Kartengestalters liegen in `quellen/umwelt/`, Ebenen aus MotiveMoe.xcf; Kartenbilder in
`data/card-art/native/`). Die Kartenbilder stehen nicht in der Palette, jede Farbe wird über feste Tabellen auf Palettenfarben gesetzt:
  * Wolken: die Original-Wolken (L122, L134), blauer Saum → Bayer-Raster; große Wolken sind aus mehreren Originalen zusammengesetzt.
  * Inseln: Form gerechnet; Gras und Erde sind aus den Originalflächen gesteppt (Felswand L134, Wiese L224 und die Kartenbilder
    „Molinda, the Cutest Being in the Sky“, „Ladder to the Sky“, „Relic in the Sky“, „Cute Bunny“ …), Ranken = Original-Ranke (L134),
    Blumen, Busch, Felsen und Säulen aus den Karten bzw. L265; Bäume und Sträucher aus dem Karten-Blatt der Pixel Academy.
  * Herzen: Form und Facetten des großen Original-Herzens (Cute Conversion L402 = Monia L512), gespiegelt (Licht von oben links).
  * Flammen: die kleinen Original-Flammen (L256) als Flackerbilder; Explosion gerechnet in deren vier Farben und Zackenform.
  * Erde: gerechnet (kein Original), im Blau des Kartenhimmels.
"""
import json
import math
import os

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HIER, '..', '..', '..'))
AUS = os.path.normpath(os.path.join(HIER, '..', 'sprites'))
QUELLEN = os.path.join(HIER, 'quellen', 'umwelt')
KARTEN = os.path.join(ROOT, 'data', 'card-art', 'native')
PAL = np.array([[int(f['hex'][i:i + 2], 16) for i in (1, 3, 5)] for f in json.load(open(os.path.join(ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']])


def roh(x):
    return np.array([int(x[i:i + 2], 16) for i in (0, 2, 4)])


def h(x):
    c = roh(x)
    assert (np.abs(PAL - c).sum(1) == 0).any(), x + ' steht nicht in der Palette'
    return c


def bayer(n):
    m = np.array([[0]])
    for _ in range(n):
        m = np.block([[4 * m, 4 * m + 2], [4 * m + 3, 4 * m + 1]])
    return (m + .5) / m.size


B8 = bayer(3)
B4 = bayer(2)
B2 = bayer(1)


def gitter(hh, w, b=B8):
    return np.tile(b, (hh // b.shape[0] + 1, w // b.shape[1] + 1))[:hh, :w]


def stufen(v, farben, raster=True, haerte=1.0):
    """Wert 0..1 → Farbreihe, Übergänge im Bayer-Raster (haerte > 1: schmalere Übergänge)."""
    n = len(farben) - 1
    x = np.clip(v, 0, 1) * n
    i = np.minimum(np.floor(x).astype(int), n - 1)
    f = np.clip((x - i - .5) * haerte + .5, 0, 1)
    g = gitter(*v.shape) if raster else .5
    return np.array(farben)[i + (f > g)]


def verlauf(f, farben, b=B8):
    """Wert in Stufen-Einheiten (0 = erste Farbe, 1 = zweite …) → Farbe; Bruchteile als Bayer-Raster."""
    P = np.array([h(c) for c in farben])
    f = np.clip(f, 0, len(P) - 1)
    i = np.minimum(np.floor(f).astype(int), len(P) - 2)
    return P[i + ((f - i) > gitter(*f.shape, b))]


def lab(c):
    c = c / 255.0
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    m = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.9505, 1, 1.089])
    f = np.where(m > .008856, np.cbrt(m), 7.787 * m + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


PLAB = lab(PAL)


def raste(rgb, nur=None):
    """Farben auf die nächste Palettenfarbe (Lab); nur = erlaubte Auswahl (Dunst bleibt im Ton des Himmels)."""
    P = PAL if nur is None else np.array([h(c) for c in nur])
    u, inv = np.unique(rgb.reshape(-1, 3), axis=0, return_inverse=True)
    d = ((lab(u.astype(float))[:, None] - lab(P)[None]) ** 2).sum(-1)
    return P[d.argmin(1)][inv.reshape(-1)].reshape(rgb.shape)


def rauschen(hh, w, zelle, rng, okt=4, kachel=True):
    """Kachelbares Wertrauschen 0..1."""
    o = np.zeros((hh, w))
    s = 0
    for k in range(okt):
        z = max(2, zelle >> k)
        gy, gx = max(1, hh // z), max(1, w // z)
        g = rng.random((gy, gx))
        y, x = np.arange(hh) * gy / hh, np.arange(w) * gx / w
        yi, xi = y.astype(int), x.astype(int)
        fy, fx = (y - yi)[:, None], (x - xi)[None]
        fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
        y1, x1 = (yi + 1) % gy, (xi + 1) % gx
        v = (g[yi][:, xi] * (1 - fx) + g[yi][:, x1] * fx) * (1 - fy) + (g[y1][:, xi] * (1 - fx) + g[y1][:, x1] * fx) * fy
        o += v * .5 ** k
        s += .5 ** k
    return o / s


def png(name, a):
    os.makedirs(AUS, exist_ok=True)
    im = Image.fromarray(a.astype(np.uint8))
    im.save(os.path.join(AUS, name + '.png'), optimize=True)
    print('%-22s %d×%d' % (name, a.shape[1], a.shape[0]))


def meta(name, d):
    with open(os.path.join(AUS, name + '.json'), 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write('\n')


def quelle(name):
    """Original-Ebene aus MotiveMoe.xcf (RGBA)."""
    return np.array(Image.open(os.path.join(QUELLEN, name + '.png')).convert('RGBA')).astype(int)


def karte(name):
    """Kartenbild in Originalgröße (RGB)."""
    return np.array(Image.open(os.path.join(KARTEN, name + '.png')).convert('RGB')).astype(int)


def stufe(rgb, anker, tol=16):
    """Jedes Pixel → Nummer der nächsten Ankerfarbe (Originalfarben einer Fläche), −1 = gehört nicht dazu."""
    A = np.array([roh(a) for a in anker])
    d = np.abs(rgb[..., None, :3] - A).max(-1)
    return np.where(d.min(-1) <= tol, d.argmin(-1), -1)


def teile(m):
    """Zusammenhängende Flecken einer Maske (8er-Nachbarschaft) → Liste von (y0, x0, Maske)."""
    m = m.copy()
    aus = []
    for y, x in zip(*np.nonzero(m)):
        if not m[y, x]:
            continue
        st, pk = [(y, x)], []
        m[y, x] = False
        while st:
            a, b = st.pop()
            pk.append((a, b))
            for c in range(max(0, a - 1), min(m.shape[0], a + 2)):
                for d in range(max(0, b - 1), min(m.shape[1], b + 2)):
                    if m[c, d]:
                        m[c, d] = False
                        st.append((c, d))
        pk = np.array(pk)
        y0, x0 = pk.min(0)
        t = np.zeros(pk.max(0) - pk.min(0) + 1, bool)
        t[pk[:, 0] - y0, pk[:, 1] - x0] = True
        aus.append((y0, x0, t))
    return aus


def schnitt(a):
    """RGBA auf den belegten Bereich zuschneiden."""
    ys, xs = np.nonzero(a[..., 3])
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


# ── Steppen: Flächen aus Originalstücken zusammensetzen (Image Quilting) ──
def flicken(quellen, P):
    """Alle P×P-Ausschnitte der Quellen (Stufenbild, −1 = ungültig), die ganz gültig sind."""
    aus = []
    for lv in quellen:
        ok = (lv >= 0).astype(int)
        I = np.pad(ok.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
        s = I[P:, P:] - I[:-P, P:] - I[P:, :-P] + I[:-P, :-P]
        for y, x in zip(*np.nonzero(s == P * P)):
            aus.append(lv[y:y + P, x:x + P])
    return np.array(aus, float)


def naht(d):
    """Billigster Weg von oben nach unten durch die Fehlerfläche d → Spalte je Zeile."""
    k = d.copy()
    for y in range(1, len(k)):
        l = np.minimum(k[y - 1], np.minimum(np.roll(k[y - 1], 1), np.roll(k[y - 1], -1)))
        l[0], l[-1] = min(k[y - 1, 0], k[y - 1, 1]), min(k[y - 1, -1], k[y - 1, -2])
        k[y] += l
    w = [int(k[-1].argmin())]
    for y in range(len(k) - 2, -1, -1):
        a, b = max(0, w[-1] - 1), min(k.shape[1], w[-1] + 2)
        w.append(a + int(k[y, a:b].argmin()))
    return w[::-1]


def steppen(F, H, W, rng, B, OV):
    """Fläche H×W aus den Flicken F, Nachbarn überlappen OV Pixel und werden an der billigsten Naht getrennt."""
    P = B + OV
    o = np.zeros((H + P, W + P))
    for by in range(0, H, B):
        for bx in range(0, W, B):
            if by == 0 and bx == 0:
                k = rng.integers(len(F))
            else:
                e = np.zeros(len(F))
                if bx:
                    e += ((F[:, :, :OV] - o[by:by + P, bx:bx + OV]) ** 2).sum((1, 2))
                if by:
                    e += ((F[:, :OV, :] - o[by:by + OV, bx:bx + P]) ** 2).sum((1, 2))
                k = rng.choice(np.nonzero(e <= e.min() * 1.2 + 1)[0])
            neu, nimm = F[k], np.ones((P, P), bool)
            if bx:
                for y, c in enumerate(naht((neu[:, :OV] - o[by:by + P, bx:bx + OV]) ** 2)):
                    nimm[y, :c] = False
            if by:
                for x, c in enumerate(naht(((neu[:OV, :] - o[by:by + OV, bx:bx + P]) ** 2).T)):
                    nimm[:c, x] = False
            o[by:by + P, bx:bx + P][nimm] = neu[nimm]
    return o[:H, :W]


# ── Fliegende Inseln ──────────────────────────────────────────────────
WELT = json.load(open(os.path.join(ROOT, 'public', 'academy', 'assets', 'map', 'world.json'), encoding='utf-8'))
NATUR = np.array(Image.open(os.path.join(ROOT, 'public', 'academy', 'assets', 'map', 'obj_natur.png')).convert('RGBA'))


def pflanze(n):
    """Baum/Strauch aus dem Karten-Blatt der Pixel Academy."""
    x, y, w, hh = WELT['ometa'][WELT['names'].index(n)][:4]
    a = NATUR[y:y + hh, x:x + w].copy()
    a[a[..., 3] < 128] = 0
    a[a[..., 3] > 0, 3] = 255
    a[..., :3] = np.where(a[..., 3:] > 0, raste(a[..., :3].astype(int)), 0)
    return a


# Originalfarben der Kartenbilder (nicht in der Palette) → Stufen; ERDE/GRAS sind die Palettenreihen dazu
ERD_ANKER = ['391c08', '6b4121', '8c5d31', 'ad7d42', '9c7139']
ERD_STUFE = np.array([0, 1, 2, 3, 2])
ERDE = ['1f0f04', '311402', '6e4421', '9d612f', 'ca874e']          # Stufe + 1; davor der Schatten
GRAS_ANKER = ['284910', '416620', '4a742a', '5a8639']
GRAS_WERT = np.array([1, 2, 2.5, 3])                               # der Grundton liegt zwischen zwei Palettenfarben → Schachbrett
GRAS = ['18300a', '2f4e1d', '3a5a25', '5b9438', '80bf59']
FELS = 'L134_ebene-141_126x127'                                     # Felswand mit Ranke, davor eine Wolke
_lager = {}


def lager(name, baue):
    if name not in _lager:
        _lager[name] = baue()
    return _lager[name]


def erd_flicken():
    c = quelle(FELS)
    q = [np.where(c[..., 3] > 0, stufe(c, ERD_ANKER, 10), -1)]
    q += [stufe(karte(n), ERD_ANKER, 10) for n in ('Ladder_to_the_Sky', 'Molinda_the_Cutest_Being_in_the_Sky', 'Relic_in_the_Sky', 'Cute_Cat')]
    return ERD_STUFE[flicken(q, 11).astype(int)].astype(float)


def gras_flicken():
    q = [stufe(karte(n), GRAS_ANKER, 10) for n in ('Molinda_the_Cutest_Being_in_the_Sky', 'Relic_in_the_Sky')]
    c = quelle('L224_ebene-110_56x18')
    q.append(np.where(c[..., 3] > 0, stufe(c, GRAS_ANKER, 10), -1))
    return flicken(q, 11)


def ranke():
    """Die frei hängende Original-Ranke: zwei gleiche Glieder von 32 Zeilen → (Glied, Spalte des Stiels oben)."""
    c = quelle(FELS)[64:96, 60:90]
    m = (c[..., 3] > 0) & ~(c[..., 2] > c[..., 0] + 25)
    a = np.zeros(c.shape, np.uint8)
    a[m, :3] = raste(c[m][:, :3])
    a[m, 3] = 255
    xs = np.nonzero(m.any(0))[0]
    return a[:, xs.min():xs.max() + 1]


def aus_karte(name, x0, y0, x1, y1, weg, tol=10):
    """Gegenstände aus einem Kartenbild lösen: alles im Kasten, was nicht Gras ist (weg = weitere Maske) → Liste RGBA."""
    k = karte(name)[y0:y1, x0:x1]
    m = (stufe(k, GRAS_ANKER, tol) < 0) & ~weg(k)
    aus = []
    for y, x, t in teile(m):
        if t.sum() < 6:
            continue
        a = np.zeros((*t.shape, 4), np.uint8)
        a[t, :3] = raste(k[y:y + t.shape[0], x:x + t.shape[1]][t])
        a[t, 3] = 255
        aus.append(a)
    return aus


def requisiten():
    """Blumen, Busch, Felsbrocken und Säulen der MOE-Karten."""
    r = {}
    r['blume'] = aus_karte('Molinda_the_Cutest_Being_in_the_Sky', 78, 22, 96, 39, lambda k: np.zeros(k.shape[:2], bool))
    k = karte('Molinda_the_Cutest_Being_in_the_Sky')[104:120, 16:32]
    yy, xx = np.mgrid[0:16, 0:16]
    m = (xx - 7.5) ** 2 + (yy - 7.5) ** 2 < 7.7 ** 2
    b = np.zeros((16, 16, 4), np.uint8)
    b[m, :3] = raste(k[m])
    b[m, 3] = 255
    r['busch'] = [b]
    grau = lambda k: (k.max(-1) - k.min(-1) > 34) | (k.max(-1) < 50)
    r['fels'] = [a for kasten in ((30, 23, 40, 33), (39, 29, 46, 35)) for a in aus_karte('Cute_Bunny', *kasten, grau) if a.shape[0] >= 4]
    s = quelle('L265_ebene-79_36x34')
    m = (s[..., 3] > 0) & (s[..., :3].min(-1) < 240)
    saeulen = []
    for y, x, t in teile(m):
        if t.sum() > 40:
            a = np.zeros((*t.shape, 4), np.uint8)
            a[t, :3] = raste(s[y:y + t.shape[0], x:x + t.shape[1]][t][:, :3])
            a[t, 3] = 255
            saeulen.append(a)
    r['saeule'] = saeulen
    return r


def insel(w, tief, rng, pflanzen, dinge):
    """Insel in Schrägsicht: Grasfläche oben, Felswand darunter, daran Wurzeln, über den Rand hängen die Ranken der Karten."""
    PAD, OBEN, HANG = 14, 104, 74
    fl = int(w * .36)                                       # Höhe der Grasfläche
    H, W = OBEN + fl + tief + HANG, w + 2 * PAD
    o = np.zeros((H, W, 4), np.uint8)

    def setze(y, x, c):
        if 0 <= y < H and 0 <= x < W:
            o[y, x] = (*c, 255)
    n1 = rauschen(1, 512, 64, rng, 4)[0]
    cy = OBEN + fl / 2
    ob, un = np.zeros(W), np.zeros(W)
    for x in range(W):
        u = (x + .5 - W / 2) / (w / 2)
        if abs(u) >= 1:
            continue
        s = math.sqrt(1 - abs(u) ** 2.3)
        ob[x] = cy - s * fl / 2 * (.86 + .3 * n1[x])
        un[x] = cy + s * fl / 2 * (.8 + .4 * n1[(x + 200) % 512])
    # Unterseite: Spitzen aus Zacken + Rauschen, in Stufen von zwei Pixeln (kantig wie die Felswand der Karten)
    zack = [(rng.uniform(-.55, .55), rng.uniform(.18, .34), rng.uniform(.55, 1)) for _ in range(4)] + [(rng.uniform(-.15, .15), .42, 1.0)]
    unten = np.zeros(W)
    for x in range(W):
        u = (x + .5 - W / 2) / (w / 2)
        if abs(u) >= .985:
            continue
        d = max(a * max(0, 1 - abs(u - c) / b) ** .8 for c, b, a in zack)
        d = max(d, .3 * (1 - u * u))
        unten[x] = un[x] + 3 + (tief - 4) * d * (.82 + .36 * n1[(x * 3 + 90) % 512])
    for x in range(0, W - 1, 2):
        unten[x + 1] = unten[x] = round(max(unten[x], unten[x + 1]) / 2) * 2 if min(unten[x], unten[x + 1]) else 0
    ob, un = np.round(ob), np.round(un)
    yy, xx = np.mgrid[0:H, 0:W]
    uu = (xx + .5 - W / 2) / (w / 2)
    fels = (un[None] > 0) & (unten[None] > 0) & (yy >= un[None] - 2) & (yy < unten[None])
    wiese = (ob[None] > 0) & (yy >= ob[None]) & (yy <= un[None])
    # Felswand: Originalsteine gesteppt, nach unten rechts eine halbe bis anderthalb Stufen dunkler
    tt = (yy - un[None]) / np.maximum(1, unten[None] - un[None])
    schatten = np.clip((.1 + tt + .6 * uu - .62) * 2.2, 0, 1) + (yy - un[None] < 2)
    e = verlauf(steppen(lager('erde', erd_flicken), H, W, rng, 7, 4) + 1 - schatten, ERDE, B4)
    p = np.pad(fels | wiese, 1)
    kante = fels & ~(p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    e[kante] = h(ERDE[1])
    e[kante & (uu > .1)] = h(ERDE[0])
    o[fels, :3] = e[fels]
    o[fels, 3] = 255

    def strang(x, y, lang, dick, wild):
        """Hängende Wurzel: wandert seitlich, läuft dünn aus, gabelt sich."""
        px, dr = float(x), rng.uniform(-.25, .25)
        for k in range(int(lang)):
            t = k / lang
            dr = np.clip(dr + rng.uniform(-wild, wild), -.75, .75)
            px += dr
            d = max(1, int(round(dick * (1 - t))))
            for i in range(d):
                c = ERDE[1] if (i == d - 1 and d > 1) or (d == 1 and k % 4 == 3) else ERDE[3] if i == 0 and d > 1 and (k // 3) % 3 == 0 else ERDE[2]
                setze(int(y + k), int(px) + i, h(c))
            if d > 1 and rng.random() < .05:
                strang(px + d, y + k, (lang - k) * rng.uniform(.4, .8), d - 1, wild * 1.6)
    for _ in range(int(w / 13) + 1):
        x = int(rng.uniform(W * .16, W * .84))
        if unten[x] > un[x] + 4:
            strang(x, unten[x] - 3, rng.uniform(10, HANG * .7), rng.integers(1, 4), .16)
    # Grasfläche: Originalwiese gesteppt, vorn rechts dunkler, hinten links heller
    tg = (yy - ob[None]) / np.maximum(1, un[None] - ob[None])
    licht = np.clip(np.round((.7 * tg + .55 * uu - .25) * 2) / 2, -.5, .5)
    g = verlauf(GRAS_WERT[steppen(lager('gras', gras_flicken), H, W, rng, 7, 4).astype(int)] - licht, GRAS, B2)
    o[wiese, :3] = g[wiese]
    o[wiese, 3] = 255
    for x in range(W):
        if ob[x] == 0:
            continue
        setze(int(un[x]), x, h(GRAS[1]))
        lang = 1 + int(n1[(x * 5) % 512] * 4) + (1 if x % 3 == 0 else 0)          # Grasbüschel hängen über die Kante
        for k in range(lang):
            setze(int(un[x]) + 1 + k, x, h(GRAS[2 if k < lang - 1 and x % 2 else 1]))
    # Ranken über den vorderen Rand
    glied = lager('ranke', ranke)
    stellen = []
    for _ in range(max(1, int(w / 38))):
        for _v in range(30):
            x = int(rng.uniform(W * .15, W * .85))
            if un[x] and all(abs(x - a) > 15 for a in stellen):
                stellen.append(x)
                break
    for x in stellen:
        lang = int(min(H - un[x] - 2, rng.uniform(.55, 1.05) * (unten[x] - un[x]) + rng.uniform(12, 40)))
        v = np.concatenate([glied] * (lang // 32 + 2))[-lang:]
        if rng.random() < .5:
            v = v[:, ::-1]
        stiel = np.nonzero(v[0, :, 3])[0]
        x0 = x - int(stiel.mean()) if len(stiel) else x
        for a, b in zip(*np.nonzero(v[..., 3])):
            setze(int(un[x]) + a, x0 + b, v[a, b, :3])
    # Bewuchs und Dinge von hinten nach vorn
    plaetze = []

    def stelle(p, rand, nah):
        for _v in range(80):
            x = rng.uniform(W * .14, W * .86)
            xi = int(x)
            if not ob[xi] or un[xi] - ob[xi] < max(8, rand + 3):
                continue
            y = rng.uniform(ob[xi] + rand, un[xi] - 2)
            b = p.shape[1] / 2
            if ob[int(max(0, x - b))] and ob[int(min(W - 1, x + b))] and all(abs(x - a) > (nah + q.shape[1]) * .42 or abs(y - c) > 5 for a, c, q in plaetze):
                plaetze.append((x, y, p))
                return
    for name, anz in pflanzen:
        p = pflanze(name)
        for _ in range(anz):
            stelle(p, 4, p.shape[1])
    req = lager('req', requisiten)
    for name, anz in dinge:
        for _ in range(anz):
            p = req[name][rng.integers(len(req[name]))]
            stelle(p, p.shape[0] * (.5 if name != 'saeule' else .2) + 2, p.shape[1])
    for x, y, p in sorted(plaetze, key=lambda q: q[1]):
        hh, ww = p.shape[:2]
        x0, y0 = int(x - ww / 2), int(y - hh + 2)
        if hh > 12:       # Schlagschatten im Raster, nach rechts unten
            for a in range(-3, 4):
                for b in range(-ww // 3, ww // 2 + 3):
                    if (b / (ww * .42)) ** 2 + (a / 3.5) ** 2 < 1 and (a + b) % 2 == 0 and 0 <= int(y) + a < H and 0 <= int(x) + b < W and wiese[int(y) + a, int(x) + b]:
                        setze(int(y) + a, int(x) + b, h(GRAS[1]))
        for a, b in zip(*np.nonzero(p[..., 3])):
            setze(y0 + a, x0 + b, p[a, b, :3])
    return schnitt(o)


DUNST = {'tag': ['02398c', '0351c9', '2b457e', '2f539d', '405f8c', '3866f0', '4e77ca', '4580f6', '4e82cb', '89abdc', '29663f', '223962'],
         'pink': ['f174ab', 'fc69c6', 'e58092', 'f8b4df', 'f3bad3', 'f8b4c8', 'd9c0ec', 'f9b3b3', 'f0bfbc', 'fae5eb']}
HIMMEL = {'tag': '0351c9', 'pink': 'f8b4df'}


def inseln():
    G, K = [('tree0', 3), ('tree1', 2)], [('bush', 2), ('bush_f', 2), ('bush_berry', 1)]
    plan = [
        (210, 96, 3, [('bigtree0', 1)] + G + K + [('tallgrass', 3)], [('saeule', 3), ('blume', 16), ('busch', 3), ('fels', 3)]),
        (160, 78, 4, [('tree0', 2), ('jtree0', 2), ('palm0', 1)] + K, [('blume', 12), ('busch', 2), ('fels', 2)]),
        (128, 66, 5, [('tree1', 2), ('tree0', 1), ('bush_f', 1), ('bush', 1)], [('saeule', 2), ('blume', 9), ('busch', 2), ('fels', 1)]),
        (96, 52, 6, [('bigtree1', 1), ('bush_f', 1)], [('blume', 7), ('busch', 1), ('fels', 1)]),
        (74, 40, 8, [('tree0', 1), ('tallgrass', 1)], [('blume', 5), ('busch', 1), ('fels', 1)]),
        (52, 30, 9, [], [('busch', 1), ('blume', 4), ('fels', 1)]),
        (112, 44, 12, [('jtree1', 1), ('fern', 2), ('bush_berry', 1)], [('blume', 8), ('busch', 2), ('saeule', 1)]),
        (64, 56, 15, [('tree1', 1)], [('blume', 4), ('fels', 2)]),
    ]
    bilder = [insel(w, t, np.random.default_rng(s), p, d) for w, t, s, p, d in plan]
    # in Zeilen packen
    teil, x, y, zeile, W = [], 0, 0, 0, 520
    for b in bilder:
        if x + b.shape[1] > W:
            x, y, zeile = 0, y + zeile + 2, 0
        teil.append([x, y, b.shape[1], b.shape[0]])
        x += b.shape[1] + 2
        zeile = max(zeile, b.shape[0])
    o = np.zeros((y + zeile, W, 4), np.uint8)
    for b, (x, y, w, hh) in zip(bilder, teil):
        o[y:y + hh, x:x + w] = b
    voll = o[..., 3] > 0
    png('inseln-nah-tag', o)
    for name, st in (('fern-tag', .5), ('nah-pink', 0), ('fern-pink', .58)):
        q = o.copy()
        if st:
            art = name[5:]
            q[voll, :3] = raste(np.round(o[voll][:, :3] * (1 - st) + h(HIMMEL[art]) * st), DUNST[art])
        png('inseln-' + name, q)
    meta('inseln', {'teile': teil})


# ── Die Erde tief unten ───────────────────────────────────────────────
def erde():
    """Land, Küsten und Meer aus großer Höhe, im Dunst: ruhig, wenig Kontrast. `tag` liegt im Blau des Kartenhimmels, `pink` in Pastell."""
    rng = np.random.default_rng(7)
    H, W = 720, 640
    hoehe = rauschen(H, W, 240, rng, 6)
    hoehe = (hoehe - hoehe.min()) / (hoehe.max() - hoehe.min())
    felder = rauschen(H, W, 40, rng, 3)
    wald = rauschen(H, W, 80, rng, 4)
    licht = np.roll(hoehe, 1, 0) - np.roll(hoehe, -1, 0) + np.roll(hoehe, 1, 1) - np.roll(hoehe, -1, 1)      # Licht von oben links
    see = hoehe < .5
    g4 = gitter(H, W, B4)
    for name, meer, land, gruen, kueste in (
            ('tag', ['02398c', '0351c9', '3866f0', '4580f6'], ['2f539d', '405f8c', '4e77ca', '4e82cb', '89abdc'], ('29663f',), '4580f6'),
            ('pink', ['d9c0ec', 'f8b4df', 'f3bad3', 'fae5eb'], ['f9b3b3', 'f0bfbc', 'ebdcc1', 'f7e0b5', 'fff8e8'], ('b3f9cf',), 'fae5eb')):
        # Meer: fast einfarbig, in der Tiefe dünn gerastert dunkler, zur Küste heller
        m = verlauf(1 - .3 * np.clip((.3 - hoehe) / .3, 0, 1) + 1.6 * np.clip((hoehe - .4) / .1, 0, 1) ** 2, meer)
        # Land: Höhe + Relief, dazu Wälder/Wiesen als Raster
        lf = np.clip((hoehe - .5) * 4 + (felder - .5) * .9 + licht * 16 + .6, 0, 2.2) + np.clip((hoehe - .76) * 7, 0, .8)
        l = verlauf(lf, land)
        bewachsen = (wald + (felder - .5) * .6 > .5) & (hoehe < .7)
        l[bewachsen & (g4 < .26) & (lf < 1.5)] = h(gruen[0])
        a = np.where(see[..., None], m, l)
        png('erde-' + name, a)


# ── Wolken ────────────────────────────────────────────────────────────
KARTENBLAU = roh('034fc9')


def wolke_original(name):
    """Original-Wolke → Deckkraft 0..1 (0 = Himmelsblau des Saums, 1 = Weiß); an der Karte abgeschnittene Seiten laufen weich aus."""
    c = quelle(name)
    v = np.clip(((c[..., :3] - KARTENBLAU) / (255 - KARTENBLAU)).mean(-1), 0, 1) * (c[..., 3] > 127)
    hh, w = v.shape
    yy, xx = np.mgrid[0:hh, 0:w]
    for rand, weg in ((v[:, 0], xx), (v[:, -1], w - 1 - xx), (v[0], yy), (v[-1], hh - 1 - yy)):
        if (rand > .35).sum() >= 4:
            v = v * np.clip(weg / 16, 0, 1) ** 1.5
    return v


def wolke_bau(stuecke):
    """Mehrere Originale übereinander (name, x, y, gespiegelt) → eine große Wolke."""
    vs = [(wolke_original(n)[:, ::-1] if sp else wolke_original(n), x, y) for n, x, y, sp in stuecke]
    H, W = max(y + v.shape[0] for v, x, y in vs), max(x + v.shape[1] for v, x, y in vs)
    o = np.zeros((H, W))
    for v, x, y in vs:
        t = o[y:y + v.shape[0], x:x + v.shape[1]]
        t[:] = 1 - (1 - t) * (1 - v)
    ys, xs = np.nonzero(o > .1)
    return o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


WOLKEN = [
    [('L122_ebene-64_133x36', 0, 0, 0)],
    [('L134_ebene-141_127x40', 0, 0, 0)],
    [('L134_ebene-141_115x30', 0, 0, 0)],
    [('L134_ebene-141_96x40', 0, 0, 0)],
    [('L134_ebene-141_88x31', 0, 0, 0)],
    [('L134_ebene-141_101x25', 0, 0, 0)],
    [('L134_ebene-141_63x25', 0, 0, 0)],
    [('L134_ebene-141_49x13', 0, 0, 0)],
    [('L134_ebene-141_65x12', 0, 0, 0)],
    [('L122_ebene-64_133x36', 0, 22, 0), ('L134_ebene-141_127x40', 92, 6, 1), ('L134_ebene-141_96x40', 58, 0, 0), ('L134_ebene-141_88x31', 30, 44, 1), ('L134_ebene-141_115x30', 96, 40, 0)],
    [('L134_ebene-141_115x30', 0, 12, 1), ('L134_ebene-141_88x31', 70, 0, 0), ('L134_ebene-141_101x25', 60, 24, 1)],
    [('L134_ebene-141_96x40', 0, 0, 1), ('L134_ebene-141_63x25', 58, 16, 0), ('L134_ebene-141_49x14', 20, 34, 0)],
]
# Farbreihen von der Saumfarbe (≈ Hintergrund) bis Weiß; fern = im Dunst, ohne Weiß
WOLKENFARBEN = {
    'nah-tag': ['0351c9', '4580f6', '89abdc', 'b4cff8', 'bddcef', 'e5edfa', 'ffffff'],
    'fern-tag': ['0351c9', '3866f0', '4580f6', '4e82cb', '89abdc'],
    'nah-pink': ['f8b4df', 'f3bad3', 'fae5eb', 'ffffff', 'ffffff'],
    'fern-pink': ['f8b4df', 'f3bad3', 'f3bad3', 'fae5eb'],
}


def wolken():
    formen = [wolke_bau(s) for s in WOLKEN]
    W, HH = max(v.shape[1] for v in formen), sum(v.shape[0] + 2 for v in formen)
    teil, y = [], 0
    for v in formen:
        teil.append([0, y, v.shape[1], v.shape[0]])
        y += v.shape[0] + 2
    for name, fb in WOLKENFARBEN.items():
        o = np.zeros((HH, W, 4), np.uint8)
        fern = name.startswith('fern')
        for v, (x, y, w, hh) in zip(formen, teil):
            f = verlauf(np.clip(v, 0, 1) ** (1.25 if fern else .9) * (len(fb) - 1), fb, B4)
            # Saum: unter 12 % weg, bis 40 % (fern: 60 %) im Raster ausgedünnt
            m = (v > .12) & ((v - .12) / (.5 if fern else .28) > gitter(hh, w, B4) - .001)
            o[y:y + hh, x:x + w, :3] = np.where(m[..., None], f, 0)
            o[y:y + hh, x:x + w, 3] = m * 255
        png('wolken-' + name, o)
    meta('wolken', {'teile': teil})


# ── Herzen ────────────────────────────────────────────────────────────
HERZ = {   # Kontur, dunkel, mittel, hell, Glanz
    'molinda': ['ffffff', 'a60f39', 'ec2d62', 'fe6794', 'fae5eb'],
    'weiss': ['c68206', 'fbe181', 'fff8e8', 'ffffff', 'ffffff'],
    'rosa': ['5a023a', 'ea2f80', 'fc69c6', 'f8b4df', 'ffffff'],
    'gelb': ['5a3c14', 'c79e05', 'ffdd00', 'feff66', 'ffffff'],
    'lila': ['1a0a3a', '702db3', 'b278ed', 'd6b3f9', 'ffffff'],
    'tiefrot': ['270d0c', '8c0014', 'c80000', 'f03232', 'ff8566'],
    'violett': ['19062d', '50008c', 'a040ff', 'c98aff', 'f1e5fa'],
    'pink': ['5a023a', 'c80480', 'f821e3', 'fa6bed', 'ffffff'],
    'feuer': ['520a0c', 'cc2b00', 'ff8b1a', 'ffdd00', 'fffbd2'],
    'gold': ['4a2a10', 'c68206', 'fad54a', 'fff196', 'ffffff'],
    'leer': ['12101f', '282834', '3e3e51', '3e3e51', '59606e'],
}
GROESSEN = [7, 9, 11, 13, 17, 23]
BLUEH = 9
ZELLE = 45
HERZ_ANKER = ['aa0000', 'b20000', 'bc0000', 'd20000', 'ff0f0f']      # Facetten des Originals: Falte/Rand … helle Facette


def herz_original():
    """Das große Original-Herz (Cute Conversion; Monias und Monamis Herz haben dieselbe Form) als Facettenbild 0..4, −1 = außen.
    Gespiegelt, damit die helle Facette oben links liegt."""
    c = quelle('L402_cute-conversion_70x54')
    y, x, t = max(teile(c[..., 3] > 0), key=lambda q: q[2].sum())
    lv = stufe(c[y:y + t.shape[0], x:x + t.shape[1]], HERZ_ANKER, 12)
    return np.where(t, lv, -1)[:, ::-1]


def herzmaske(w):
    """Kleines Herz der Breite w (ungerade), symmetrisch, Spitze unten."""
    hh = int(round(w * .92))
    q = 5
    s = np.zeros((hh, w))
    for a in range(q):
        for b in range(q):
            x = ((np.arange(w) + (a + .5) / q) / w * 2 - 1) * 1.16
            y = 1.24 - ((np.arange(hh) + (b + .5) / q) / hh) * 2.27
            X, Y = np.meshgrid(x, y)
            s += ((X * X + Y * Y - 1) ** 3 - X * X * Y ** 3) < 0
    m = s >= q * q * .5
    m[-1] = False
    m[-1, w // 2] = True
    if hh > 2:
        m[-2, w // 2 - 1:w // 2 + 2] = True
    return m


def herzform(w):
    """Herz der Breite w → (Maske, Facette 0..4). Ab 17 px die verkleinerte Originalform, darunter die kleine Form mit den Facetten des Originals."""
    O = lager('herz', herz_original)
    H0, W0 = O.shape
    if w < 17:
        m = herzmaske(w)
        hh = m.shape[0]
        ys, xs = np.minimum(H0 - 1, ((np.arange(hh) + .5) / hh * H0).astype(int)), np.minimum(W0 - 1, ((np.arange(w) + .5) / w * W0).astype(int))
        lv = O[ys][:, xs]
        return m, np.where(lv < 0, 0, lv)
    hh = int(round(w * H0 / W0))
    m, lv = np.zeros((hh, w), bool), np.zeros((hh, w), int)
    q = 4
    for y in range(hh):
        for x in range(w):
            ys = np.minimum(H0 - 1, ((y + (np.arange(q) + .5) / q) / hh * H0).astype(int))
            xs = np.minimum(W0 - 1, ((x + (np.arange(q) + .5) / q) / w * W0).astype(int))
            p = O[ys][:, xs].ravel()
            if (p >= 0).mean() >= .5:
                m[y, x] = True
                lv[y, x] = np.bincount(p[p >= 0], minlength=5).argmax()
    if w < 30:           # die Falte in der Mitte wird klein zu einem Strich: weglassen
        yy, xx = np.mgrid[0:hh, 0:w]
        lv[(lv < 2) & (np.abs(xx + .5 - w / 2) < w * .2) & (yy < hh * .62)] = 2
    return m, lv


def herz(w, fb, duenn=0.0):
    m, lv = herzform(w)
    hh = m.shape[0]
    p = np.pad(m, 1)
    kante = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    f = [h(c) for c in fb]
    o = np.zeros((hh, w, 4), np.uint8)
    if w >= 17:      # fünf Facetten: dunkel, Raster, mittel, Raster, hell
        c = verlauf(np.array([0, .5, 1, 1.5, 2])[lv], fb[1:4], B2)
    else:
        c = np.array([f[1], f[2], f[2], f[3], f[3]])[lv]
    o[m, :3] = c[m]
    # Glanzpunkt oben in der hellen Facette
    innen = m & ~kante & (lv >= 3)
    if innen.any() and w >= 9:
        ys, xs = np.nonzero(innen)
        k = np.lexsort((xs, ys))[0]
        y0, x0 = ys[k] + (w >= 17), xs[k]
        g = max(1, w // 9)
        gl = innen & (np.abs(np.mgrid[0:hh, 0:w][0] - y0) < g) & (np.mgrid[0:hh, 0:w][1] >= x0 - g) & (np.mgrid[0:hh, 0:w][1] < x0 + g + (w >= 13))
        o[gl, :3] = f[4]
    o[kante, :3] = f[0]
    o[m, 3] = 255
    if duenn > 0:
        o[gitter(hh, w, B4) < duenn] = 0
    return o


def herzen():
    n = len(GROESSEN) + BLUEH
    o = np.zeros((ZELLE * len(HERZ), ZELLE * n, 4), np.uint8)
    for z, fb in enumerate(HERZ.values()):
        for k in range(n):
            if k < len(GROESSEN):
                a = herz(GROESSEN[k], fb)
            else:
                t = (k - len(GROESSEN) + 1) / (BLUEH + .5)
                a = herz(int(11 + 32 * t ** .8) | 1, fb, duenn=t ** .9)
            hh, w = a.shape[:2]
            y, x = z * ZELLE + (ZELLE - hh) // 2, k * ZELLE + (ZELLE - w) // 2
            o[y:y + hh, x:x + w] = a
    png('herzen', o)
    meta('herzen', {'sheet': 'herzen.png', 'frameWidth': ZELLE, 'frameHeight': ZELLE, 'frames': n, 'frameMs': 34, 'layout': 'horizontal',
                    'reihen': list(HERZ), 'groessen': GROESSEN, 'bluehen': [len(GROESSEN), BLUEH]})


# ── Flammen in der Luft (Monia, Cute Phoenix) ─────────────────────────
FEUER_ANKER = ['ca2c29', 'f47b22', 'f6e70e', 'f7f5b8']               # die vier Flammenfarben der Originale
FEUER = ['c0141c', 'f87420', 'ffeb1a', 'f8f8bd']
GLUT = '8c0014'


def flammen_original():
    """Die kleinen Original-Flammen (L256) als Stufenbilder 0..3 (−1 = leer). Im Original stehen sie auf etwas und sind unten offen;
    hier wird der Kern gefüllt und ein runder Fuß angesetzt, damit sie frei in der Luft hängen können."""
    aus = []
    for n, y0, y1, x0, x1 in (('L256_ebene-67_10x14', 0, 14, 0, 10), ('L256_ebene-67_19x32', 0, 16, 0, 11), ('L256_ebene-67_19x27', 14, 27, 0, 11),
                              ('L256_ebene-67_19x32', 17, 32, 7, 19), ('L256_ebene-67_19x27', 0, 11, 7, 19)):
        c = quelle(n)[y0:y1, x0:x1]
        lv = np.where(c[..., 3] > 0, stufe(c, FEUER_ANKER, 40), -1)
        ys, xs = np.nonzero(lv >= 0)
        lv = lv[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        for y in range(len(lv) // 2, len(lv)):               # hohlen Kern füllen
            b = np.nonzero(lv[y] >= 1)[0]
            if len(b):
                z = lv[y, b[0]:b[-1] + 1]
                z[z < 0] = 3
        voll = [y for y in range(len(lv)) if (lv[y] >= 1).sum() >= 5]
        b = np.nonzero(lv[voll[-1]] >= 0)[0]
        lv = lv[:voll[-1] + 1]
        a, e = b[0], b[-1]
        fuss = np.full((3, lv.shape[1]), -1)
        for k, reihe in enumerate(([0, 1, 2, 3], [0, 1, 2], [0, 0])):
            a, e = a + 1 + (k > 0), e - 1 - (k > 0)
            for i in range(a, e + 1):
                fuss[k, i] = reihe[min(i - a, e - i, len(reihe) - 1)]
        aus.append(np.concatenate([lv, fuss]))
    return aus


def male(lv, farben):
    o = np.zeros((*lv.shape, 4), np.uint8)
    for i, c in enumerate(farben):
        o[lv == i] = (*h(c), 255)
    return o


def flammen():
    """Vier Flackerbilder (Originale), danach vier Bilder Verglühen: die Flamme kühlt von innen aus, schrumpft und zerfällt im Raster."""
    F = flammen_original()[:4]
    Z = 22
    o = np.zeros((Z, Z * 8, 4), np.uint8)
    for k in range(8):
        lv = F[k % 4].copy()
        n = max(0, k - 3)
        for i in range(n):                                   # abkühlen; ab dem zweiten Bild Schicht um Schicht abtragen
            if i:
                m = np.pad(lv >= 0, 1)
                lv = np.where(m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:], lv, -1)
            lv = np.where(lv >= 0, np.maximum(lv - 1, 0), -1)
        hh, w = lv.shape
        a = male(lv, FEUER)
        if n >= 3:
            a[(lv == 0) & (gitter(hh, w, B2) < .5)] = (*h(GLUT), 255)
            a[gitter(hh, w, B4) < (n - 2) * .3] = 0
        y, x = Z - 2 - hh - n, k * Z + (Z - w) // 2
        o[y:y + hh, x:x + w] = a
        if n:                                                # Funken steigen
            for i, (dx, c) in enumerate(((-3, 2), (2, 1), (4, 2))[:4 - n]):
                o[max(1, y - n - i * 2), k * Z + Z // 2 + dx] = (*h(FEUER[max(0, c - n // 2)]), 255)
    png('flammen', o)
    meta('flammen', {'sheet': 'flammen.png', 'frameWidth': Z, 'frameHeight': Z, 'frames': 8, 'frameMs': 90, 'layout': 'horizontal', 'reihen': ['feuer'], 'flackern': [0, 4], 'vergluehen': [4, 4]})


# ── Herz-Detonation der Feuerherzen (Cute Phoenix) ────────────────────
def herzfeld(H, W, cx, cy):
    """Für jedes Pixel: wie groß (Halbbreite ≈ 1,14 · Wert) müsste ein Herz um (cx, cy) sein, damit das Pixel auf seinem Rand liegt."""
    yy, xx = np.mgrid[0:H, 0:W]
    X, Y = xx + .5 - cx, cy - (yy + .5)
    lo, hi = np.full(X.shape, .01), np.full(X.shape, float(H + W) * 2)
    for _ in range(26):
        s = (lo + hi) / 2
        a, b = X / s, Y / s + .12
        drin = (a * a + b * b - 1) ** 3 - a * a * b ** 3 < 0
        hi = np.where(drin, s, hi)
        lo = np.where(drin, lo, s)
    return hi, np.arctan2(X, Y)


def zacken(winkel, n, rng, takt=0):
    """Zackenkranz: je Zahn eine eigene Höhe, Dreiecksprofil (wie die Flammenzungen der Originale)."""
    f = (winkel / (2 * np.pi) + .5) * n + takt
    hoch = rng.uniform(.35, 1, n)
    return hoch[np.floor(f).astype(int) % n] * (1 - np.abs(2 * (f % 1) - 1))


def knall(rho, wi, N, Z, farben, glut, r0, r1, zahn, spitz, saat, funkenfarben):
    """Detonation: Bänder von außen (farben[0]) nach innen, jedes mit eigenem Zackenkranz; das Innere brennt aus, der Rest zerfällt im Raster."""
    rng = np.random.default_rng(saat)
    o = np.zeros((Z, Z * N, 4), np.uint8)
    funken = [(rng.uniform(0, 2 * np.pi), rng.uniform(.9, 1.25), rng.integers(1, 3)) for _ in range(14)]
    for k in range(N):
        t = k / (N - 1)
        Ro = r0 + (r1 - r0) * (1 - (1 - t) ** 2.4)
        z = [zacken(wi, zahn[i], np.random.default_rng(saat + 30 + i), k * .37 * (1 if i % 2 else -1)) for i in range(5)]
        grenzen = [1.0, .86 - .1 * t, .68 - .3 * t, .46 - .46 * min(1, t * 1.5)]
        lv = np.full((Z, Z), -1)
        for i, g in enumerate(grenzen):
            lv[rho < Ro * g * (1 + spitz * z[i] * (.4 + t))] = i
        loch = Ro * np.clip((t - .3) / .7, 0, 1) ** .7 * 1.12
        lv[rho < loch * (1 - .28 * z[4])] = -1
        a = male(lv, farben)
        if t > .6:
            a[gitter(Z, Z, B4) < (t - .6) / .4 * .8] = 0
            a[(lv == 0) & (gitter(Z, Z, B2) < .5) & (a[..., 3] > 0)] = (*h(glut), 255)
        if 0 < k < N - 1:
            for w0, r, g in funken:
                d = Ro * r + 3
                y, x = int(Z / 2 - math.cos(w0) * d * 1.05 - 3 * t), int(Z / 2 + math.sin(w0) * d * 1.14)
                if 0 <= y < Z - g and 0 <= x < Z - g and (g == 1 or t < .7):
                    a[y:y + g, x:x + g] = (*h(funkenfarben[0 if t < .4 else 1 if t < .75 else 2]), 255)
        o[:, k * Z:(k + 1) * Z] = a
    return o


def explosion():
    N, Z = 9, 64
    rho, wi = herzfeld(Z, Z, Z / 2, Z / 2 + 2)
    png('explosion', knall(rho, wi, N, Z, FEUER, GLUT, 5, 25, [11, 13, 9, 12, 10], .3, 11, [FEUER[2], FEUER[1], FEUER[0]]))
    meta('explosion', {'sheet': 'explosion.png', 'frameWidth': Z, 'frameHeight': Z, 'frames': N, 'frameMs': 55, 'loop': False, 'layout': 'horizontal', 'reihen': ['feuer']})


BLITZ = ['fe6794', 'f8b4c8', 'fae5eb', 'ffffff']


def moe_blitz():
    """Zündblitz der MOE Bomb: gezackter Stern in Rosa und Weiß."""
    N, Z = 6, 96
    yy, xx = np.mgrid[0:Z, 0:Z]
    X, Y = xx + .5 - Z / 2, Z / 2 - (yy + .5)
    png('moe-blitz', knall(np.hypot(X, Y), np.arctan2(X, Y), N, Z, BLITZ, 'ec2d62', 9, 30, [8, 12, 8, 10, 9], .62, 5, ['ffffff', 'fae5eb', 'fe6794']))
    meta('moe-blitz', {'sheet': 'moe-blitz.png', 'frameWidth': Z, 'frameHeight': Z, 'frames': N, 'frameMs': 50, 'loop': False, 'layout': 'horizontal', 'reihen': ['blitz']})


# ── Wölkchen ──────────────────────────────────────────────────────────
PUFF = ['89abdc', 'b4cff8', 'e5edfa', 'ffffff', 'ffffff']


def ballen(H, W, kugeln, duenn=0.0):
    """Wolke aus Kugeln (cx, cy, r), Licht von oben links, weicher Saum im Raster wie bei den Wolken der Karten."""
    tiefe, ton, rand = np.full((H, W), -1.0), np.zeros((H, W)), np.ones((H, W))
    yy, xx = np.mgrid[0:H, 0:W]
    for cx, cy, r in kugeln:
        if r < 1:
            continue
        dx, dy = (xx + .5 - cx) / r, (yy + .5 - cy) / r
        q = dx * dx + dy * dy
        z = np.sqrt(np.clip(1 - q, 0, 1))
        neu = (q < 1) & (z * r + cy * .3 > tiefe)
        tiefe[neu] = (z * r + cy * .3)[neu]
        ton[neu] = (.62 - .42 * dx - .6 * dy + .3 * z)[neu]
        rand = np.where(q < 1, np.minimum(rand, 1 - z), rand)
    m = tiefe > -1
    o = np.zeros((H, W, 4), np.uint8)
    o[..., :3] = verlauf(np.clip(ton, 0, 1) * (len(PUFF) - 1), PUFF, B4)
    saum = 1 - np.where(m, rand, 1)                           # 0 am Rand, 1 in der Mitte der vordersten Kugel
    o[..., 3] = (m & (saum * 3.2 + .12 - duenn * 1.6 > gitter(H, W, B4))) * 255
    return o


def drauf(o, a, y, x):
    """RGBA a mittig bei (y, x) in o setzen (nur deckende Pixel)."""
    hh, w = a.shape[:2]
    y0, x0 = int(round(y - hh / 2)), int(round(x - w / 2))
    for i, j in zip(*np.nonzero(a[..., 3])):
        if 0 <= y0 + i < o.shape[0] and 0 <= x0 + j < o.shape[1]:
            o[y0 + i, x0 + j] = a[i, j]


FEDER = np.array([[0, 0, 0, 2, 0], [0, 0, 2, 2, 1], [0, 2, 2, 1, 0], [2, 2, 1, 0, 0], [3, 1, 0, 0, 0]])


def feder(gespiegelt):
    f = FEDER[:, ::-1] if gespiegelt else FEDER
    o = np.zeros((5, 5, 4), np.uint8)
    for i, c in ((1, 'b4cff8'), (2, 'ffffff'), (3, '89abdc')):
        o[f == i] = (*h(c), 255)
    return o


def puff():
    """Ein Cute-Gegner zerplatzt zu einem Wölkchen; Herzchen und Federn fliegen davon."""
    N, Z = 8, 64
    rng = np.random.default_rng(5)
    kug = [(rng.uniform(0, 2 * np.pi), rng.uniform(.7, 1.15), rng.uniform(.75, 1.2)) for _ in range(9)]
    herzl = [(a + rng.uniform(-.3, .3), rng.uniform(.8, 1.1), ('rosa', 'molinda', 'pink', 'rosa', 'molinda')[i]) for i, a in enumerate(np.linspace(.4, 2 * np.pi + .4, 5, endpoint=False))]
    o = np.zeros((Z, Z * N, 4), np.uint8)
    for k in range(N):
        t = k / (N - 1)
        e = 1 - (1 - t) ** 2
        ks = [(Z / 2, Z / 2, 13 * (1 - t * 2.2))] + [(Z / 2 + math.sin(a) * (3 + 16 * e) * d, Z / 2 - math.cos(a) * (3 + 14 * e) * d - 2 * t, (4 + 7 * math.sin(min(1, t * 2.2 + .25) * math.pi / 2) - 5.5 * t) * g) for a, d, g in kug]
        a = ballen(Z, Z, sorted(ks, key=lambda q: q[1]), max(0, (t - .3) / .7))
        if k:
            for i, (w0, d, farbe) in enumerate(herzl):
                if k < N - 1 or i % 2:
                    drauf(a, herz(7 if i % 2 else 9, HERZ[farbe], duenn=.5 if k >= N - 2 else 0), Z / 2 - math.cos(w0) * (6 + 21 * e) * d - 2, Z / 2 + math.sin(w0) * (6 + 23 * e) * d)
            for i, w0 in enumerate((2.3, 4.4, 5.6)):
                if k < N - 1:
                    drauf(a, feder(i % 2), Z / 2 - math.cos(w0) * (4 + 14 * e) + 9 * t * t, Z / 2 + math.sin(w0) * (5 + 20 * e))
        o[:, k * Z:(k + 1) * Z] = a
    png('puff', o)
    meta('puff', {'sheet': 'puff.png', 'frameWidth': Z, 'frameHeight': Z, 'frames': N, 'frameMs': 55, 'loop': False, 'layout': 'horizontal', 'reihen': ['puff']})


def einschlag():
    """Der Cute Bunny landet mit Wucht in der Luft: ein flacher Wolkenring läuft auseinander."""
    N, ZW, ZH = 7, 64, 32
    rng = np.random.default_rng(8)
    kug = [(a + rng.uniform(-.12, .12), rng.uniform(.8, 1.2)) for a in np.linspace(0, 2 * np.pi, 14, endpoint=False)]
    o = np.zeros((ZH, ZW * N, 4), np.uint8)
    for k in range(N):
        t = k / (N - 1)
        e = 1 - (1 - t) ** 2.2
        ks = [(ZW / 2 + math.sin(a) * (7 + 19 * e), ZH / 2 + 1 - math.cos(a) * (2.5 + 7 * e), (5.2 - 3.2 * t) * g * (.8 + .2 * -math.cos(a))) for a, g in kug]
        if k < 2:
            ks.append((ZW / 2, ZH / 2 + 1, 7 - 3 * k))
        o[:, k * ZW:(k + 1) * ZW] = ballen(ZH, ZW, sorted(ks, key=lambda q: q[1]), max(0, (t - .35) / .65))
    png('einschlag', o)
    meta('einschlag', {'sheet': 'einschlag.png', 'frameWidth': ZW, 'frameHeight': ZH, 'frames': N, 'frameMs': 50, 'loop': False, 'layout': 'horizontal', 'reihen': ['einschlag']})


# ── Die Herz-Explosion der MOE Bomb ───────────────────────────────────
MOE_ROSA = ['ae264c', 'ec2d62', 'fe6794', 'f8b4c8', 'fae5eb']        # Monias großes Herz (L512) in Palettenfarben, Facette 0..4


def herz_riesig(H, W, cx, cy, breite):
    """Das Original-Herz in beliebiger Größe um (cx, cy): → (Deckung 0..1, Facette als Kommazahl); weich abgetastet, damit die
    Facettengrenzen als Raster statt als Riesenpixel erscheinen."""
    O = lager('herz', herz_original)
    H0, W0 = O.shape
    D = np.pad((O >= 0).astype(float), 1)
    L = np.pad(np.where(O < 0, 0, O).astype(float), 1, mode='edge')
    yy, xx = np.mgrid[0:H, 0:W]
    u = np.clip((xx + .5 - cx) / breite * W0 + W0 / 2 + .5, 0, W0 + .999)
    v = np.clip((yy + .5 - cy) / breite * W0 + H0 / 2 + .5, 0, H0 + .999)
    ui, vi = u.astype(int), v.astype(int)
    fu, fv = u - ui, v - vi
    ui1, vi1 = np.minimum(ui + 1, W0 + 1), np.minimum(vi + 1, H0 + 1)

    def lies(A):
        return (A[vi, ui] * (1 - fu) + A[vi, ui1] * fu) * (1 - fv) + (A[vi1, ui] * (1 - fu) + A[vi1, ui1] * fu) * fv
    return lies(D), lies(L)


def moe_explosion():
    """Ein riesiges Herz wächst vom Zündpunkt über den ganzen Schirm hinaus und dünnt im Raster aus; kleine Herzen und Funken fliegen mit.
    Das Spiel legt jedes Bild mittig auf den Schirm."""
    N, W, H = 12, 640, 360
    rng = np.random.default_rng(2)
    breiten = [44, 120, 250, 430, 650, 900, 1180, 1450, 1720, 2000, 2280, 2560]
    duenn = [0, 0, 0, 0, .1, .22, .36, .5, .64, .76, .87, .95]
    flug = [(rng.uniform(0, 2 * np.pi), rng.uniform(16, 44), int(rng.choice([9, 11, 13, 17, 23])), str(rng.choice(['weiss', 'molinda', 'gold', 'rosa', 'weiss']))) for _ in range(34)]
    stern = [(rng.uniform(0, 2 * np.pi), rng.uniform(24, 62), int(rng.integers(1, 3))) for _ in range(70)]
    o = np.zeros((H, W * N, 4), np.uint8)
    g8 = gitter(H, W, B8)
    for k in range(N):
        b = breiten[k]
        d, lv = herz_riesig(H, W, W / 2, H / 2 - b * .02, b)
        a = np.zeros((H, W, 4), np.uint8)
        a[..., :3] = verlauf(lv, MOE_ROSA, B4)
        m = d >= .5
        n = int(max(1, min(5, b / 60)))                          # Kontur 1–5 px breit
        p = np.pad(m, n, mode='edge')
        a[m & ~(p[:-2 * n, n:-n] & p[2 * n:, n:-n] & p[n:-n, :-2 * n] & p[n:-n, 2 * n:]), :3] = h('a60f39')
        a[..., 3] = m * 255
        a[g8 < duenn[k]] = 0
        for w0, tempo, gr, farbe in flug:
            r = tempo * (k + .4)
            if k and r < 420:
                drauf(a, herz(gr, HERZ[farbe], duenn=min(.9, duenn[k] * .8)), H / 2 - math.cos(w0) * r * .8, W / 2 + math.sin(w0) * r)
        for w0, tempo, gr in stern:
            r = tempo * (k + .7)
            y, x = int(H / 2 - math.cos(w0) * r * .8), int(W / 2 + math.sin(w0) * r)
            if k and gr < y < H - 2 * gr and gr < x < W - 2 * gr and k < N - 1:
                c = (*h('ffffff' if k < 7 else 'fff196'), 255)
                a[y - gr:y + 2 * gr, x:x + gr] = c
                a[y:y + gr, x - gr:x + 2 * gr] = c
        o[:, k * W:(k + 1) * W] = a
    png('moe-explosion', o)
    meta('moe-explosion', {'sheet': 'moe-explosion.png', 'frameWidth': W, 'frameHeight': H, 'frames': N, 'frameMs': 50, 'loop': False, 'layout': 'horizontal', 'reihen': ['herz']})


# ── Warnzeichen ───────────────────────────────────────────────────────
AUSRUF = ['..####..', '.#aaaa#.', '.#abbb#.', '.#abbb#.', '.#abbb#.', '.#abbb#.', '.#abbc#.', '.#abbc#.', '..#bc#..', '..#bc#..', '..#bc#..', '...##...', '..####..', '.#abbc#.', '.#abbc#.', '.#bccc#.', '..####..']
FUNKE = [['....', '.cc.', '.cc.', '....'],
         ['...b...', '..bcb..', '.bcdcb.', 'bcdddcb', '.bcdcb.', '..bcb..', '...b...'],
         ['....a....', '....b....', '...bcb...', '..bcdcb..', 'abcdddcba', '..bcdcb..', '...bcb...', '....b....', '....a....'],
         ['...a...', '..a.a..', '.a.b.a.', 'a.bcb.a', '.a.b.a.', '..a.a..', '...a...']]


def muster(zeilen, farben):
    o = np.zeros((len(zeilen), len(zeilen[0]), 4), np.uint8)
    for y, z in enumerate(zeilen):
        for x, c in enumerate(z):
            if c in farben:
                o[y, x] = (*h(farben[c]), 255)
    return o


def warnung():
    """Reihe `ausruf`: blinkendes Warnzeichen am Bildrand; Reihe `spur`: Funke als Lauflicht für Monias Stoßrichtung."""
    ZW, ZH, N = 20, 24, 4
    o = np.zeros((ZH * 2, ZW * N, 4), np.uint8)
    hell = {'#': '270d0c', 'a': 'ffffff', 'b': 'ffeb1a', 'c': 'f87420'}
    matt = {'#': '270d0c', 'a': 'f87420', 'b': 'c0141c', 'c': '8c0014'}
    for k in range(N):
        t = np.zeros((ZH, ZW, 4), np.uint8)
        drauf(t, muster(AUSRUF, hell if k < 2 else matt), ZH / 2 - (k == 0), ZW / 2)
        if k == 0:                                         # Strahlen beim Aufblinken
            for y, x in ((3, 2), (2, 4), (3, 17), (2, 15), (12, 1), (12, 18)):
                t[y, x] = (*h('ffeb1a'), 255)
        o[:ZH, k * ZW:(k + 1) * ZW] = t
        t = np.zeros((ZH, ZW, 4), np.uint8)
        drauf(t, muster(FUNKE[k], dict(zip('abcd', FEUER))), ZH / 2, ZW / 2)
        o[ZH:, k * ZW:(k + 1) * ZW] = t
    png('warnung', o)
    meta('warnung', {'sheet': 'warnung.png', 'frameWidth': ZW, 'frameHeight': ZH, 'frames': N, 'frameMs': 110, 'loop': True, 'layout': 'horizontal', 'reihen': ['ausruf', 'spur']})


# ── Symbole der Verbesserungen ────────────────────────────────────────
def umriss(a, farbe, dick=1):
    """Dunkle Kontur um alles Deckende (außen)."""
    m = a[..., 3] > 0
    for _ in range(dick):
        p = np.pad(m, 1)
        n = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
        a[n & ~m] = (*h(farbe), 255)
        m = n | m
    return a


def bombe_original():
    """Die MOE Bomb des Kartengestalters (Herz mit Lunte) aus L376."""
    c = quelle('L376_moe-bomb_42x20')[:, :16]
    y, x, t = max(teile(c[..., 3] > 0), key=lambda q: q[2].sum())
    a = np.zeros((*t.shape, 4), np.uint8)
    a[t, :3] = raste(c[y:y + t.shape[0], x:x + t.shape[1]][t][:, :3])
    a[t, 3] = 255
    return a


def fluegel_original():
    """Molindas Flügel (Ansicht von vorn, gespreizt) → (links, rechts)."""
    c = quelle('molinda_wings_front_spread')
    aus = []
    for y, x, t in sorted([q for q in teile(c[..., 3] > 127) if q[2].sum() > 30], key=lambda q: q[1]):
        a = np.zeros((*t.shape, 4), np.uint8)
        a[t, :3] = raste(c[y:y + t.shape[0], x:x + t.shape[1]][t][:, :3])
        a[t, 3] = 255
        aus.append(a)
    return aus[0], aus[-1]


def funkeln(a, y, x, farbe='ffffff', g=2):
    for i in range(-g, g + 1):
        for yy, xx in ((y + i, x), (y, x + i)):
            if 0 <= yy < a.shape[0] and 0 <= xx < a.shape[1]:
                a[yy, xx] = (*h(farbe), 255)


def symbole():
    ZW, ZH = 48, 40
    reihen = ['herz', 'schuss', 'fluegel', 'doppelt', 'gross', 'bombe', 'schutz']
    o = np.zeros((ZH * len(reihen), ZW, 4), np.uint8)
    M, Wz = HERZ['molinda'], HERZ['weiss']
    for z, name in enumerate(reihen):
        a = np.zeros((ZH, ZW, 4), np.uint8)
        if name == 'herz':                                   # ein Herz mehr
            drauf(a, herz(27, M), 21, 21)
            plus = np.zeros((12, 12, 4), np.uint8)
            plus[5:7, 1:11] = plus[1:11, 5:7] = (*h('ffffff'), 255)
            drauf(a, umriss(plus, '270d0c'), 9, 39)
        elif name == 'schuss':                               # Herzen dicht hintereinander
            for gr, y, x in ((9, 31, 9), (11, 25, 17), (13, 18, 26), (17, 10, 36)):
                drauf(a, herz(gr, M), y, x)
            for y, x in ((36, 13), (33, 21), (27, 30), (37, 4)):
                a[y, x] = a[y - 1, x + 1] = (*h('fae5eb'), 255)
        elif name == 'fluegel':
            l, r = lager('fluegel', fluegel_original)
            drauf(a, l, 19, 13)
            drauf(a, r, 19, 35)
            for y, x in ((34, 6), (36, 12), (34, 42), (36, 36), (37, 24)):       # Fahrtwind
                a[y:y + 3, x] = (*h('b4cff8'), 255)
        elif name == 'doppelt':
            drauf(a, herz(19, M), 20, 13)
            drauf(a, herz(19, M), 20, 35)
        elif name == 'gross':
            drauf(a, herz(35, M), 21, 23)
            funkeln(a, 6, 41)
            funkeln(a, 33, 6, 'fff196', 1)
        elif name == 'bombe':
            b = lager('bombe', bombe_original)
            drauf(a, b, 14, 13)
            drauf(a, b, 14, 35)
            drauf(a, b, 26, 24)
        elif name == 'schutz':                               # Herz im goldenen Schein
            yy, xx = np.mgrid[0:ZH, 0:ZW]
            r = np.hypot((xx + .5 - 24) / 1.12, yy + .5 - 20)
            ring = verlauf(np.clip((r - 11) / 6, 0, 1) * 3, ['fffbd2', 'fff196', 'fad54a', 'c68206'], B4)
            m = (r < 18) & (r > 11.5) & ((r > 15.5) | (gitter(ZH, ZW, B2) < .5) | (r < 12.5))
            a[m, :3] = ring[m]
            a[m, 3] = 255
            a[(r >= 17) & (r < 18) & (xx + yy > 46)] = (*h('8b5b04'), 255)
            drauf(a, herz(19, M), 21, 24)
            funkeln(a, 5, 39, 'ffffff', 2)
        o[z * ZH:(z + 1) * ZH] = a
    png('symbole', o)
    meta('symbole', {'sheet': 'symbole.png', 'frameWidth': ZW, 'frameHeight': ZH, 'frames': 1, 'frameMs': 0, 'layout': 'horizontal', 'reihen': reihen})


# ── Schriftzug ────────────────────────────────────────────────────────
SCHRIFT = {
    'M': ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
    'E': ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
    'W': ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
    'A': ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    'R': ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
    'S': ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
}


def rand_innen(f, n, dy, dx):
    """Pixel der Fläche f, die höchstens n Pixel von der Kante in Richtung (dy, dx) liegen (Glanz- und Schattenkanten)."""
    p = np.pad(f, n)
    m = np.zeros_like(f)
    H, W = f.shape
    for k in range(1, n + 1):
        m |= f & ~p[n + dy * k:n + dy * k + H, n + dx * k:n + dx * k + W]
    return m


def gross(a, k):
    """Ganzzahlig vergrößern (harte Pixel)."""
    return np.repeat(np.repeat(a, k, 0), k, 1)


def logo():
    """„MOE WARS“ für das Titelbild: dicke Pixelbuchstaben mit Verlauf, Glanzkanten, Innenschatten, Kontur und Tiefe wie das Logo von
    Pixel Parties; das O ist ein großes Bombenherz (Form des Original-Herzens) mit Lunte und Funken, außen Molindas Flügel (3-fach)."""
    K, RAND, LUECKE, OBEN = 10, 66, 28, 26
    H = 7 * K + OBEN + 30
    W = RAND * 2 + (7 * 5 + 6) * K + LUECKE
    f = np.zeros((H, W), bool)                               # Buchstabenfläche
    x, y0, ox = RAND, OBEN, 0
    for c in 'MOE WARS':
        if c == ' ':
            x += LUECKE
            continue
        if c == 'O':
            ox = x
        else:
            for j, z in enumerate(SCHRIFT[c]):
                for i, q in enumerate(z):
                    if q == '#':
                        f[y0 + j * K:y0 + (j + 1) * K, x + i * K:x + (i + 1) * K] = True
        x += 6 * K
    a = np.zeros((H, W, 4), np.uint8)
    yy, xx = np.mgrid[0:H, 0:W]
    t = (yy - y0) / (7 * K)
    # Verlauf Rosa → Rot, darüber ein heller Glanzstreifen im oberen Drittel
    v = t * 3.7 - .1 - .9 * ((t > .3) & (t < .42)) - .5 * ((t > .46) & (t < .5))
    a[f, :3] = verlauf(v, ['fae5eb', 'f8b4c8', 'fe6794', 'ec2d62', 'c0141c', 'a60f39'], B4)[f]
    hell2 = (rand_innen(f, 4, -1, 0) | rand_innen(f, 4, 0, -1)) & f
    a[hell2 & (gitter(H, W, B2) < .5), :3] = h('fae5eb')                                     # weiche Glanzkante (Raster)
    dunkel2 = rand_innen(f, 3, 1, 0) | rand_innen(f, 3, 0, 1)
    a[dunkel2, :3] = verlauf(np.full((H, W), 0.0) + (t > .5) * 1.0 + .5, ['ec2d62', 'c0141c', 'a60f39'], B2)[dunkel2]   # Innenschatten unten rechts
    a[rand_innen(f, 1, 1, 0) | rand_innen(f, 1, 0, 1), :3] = h('a60f39')
    a[rand_innen(f, 2, -1, 0) | rand_innen(f, 2, 0, -1), :3] = h('ffffff')                    # harte Glanzkante oben links
    a[f, 3] = 255
    # das O: Bombenherz mit Lunte und Funken
    hz = herz(73, HERZ['tiefrot'])
    hy, hx = y0 + 7 * K / 2 + 2, ox + 5 * K / 2
    drauf(a, hz, hy, hx)
    for y, x1 in ((int(hy) - 27, int(hx) - 17), (int(hy) - 25, int(hx) - 19)):                # Glanzlicht wie auf der MOE Bomb
        a[y:y + 3, x1:x1 + 7] = (*h('ff8566'), 255)
    a[int(hy) - 24:int(hy) - 18, int(hx) - 21:int(hx) - 18] = (*h('ff8566'), 255)
    lx, ly = int(hx) + 2, y0 - 2
    for dy, dx in ((2, 0), (0, 0), (-2, 1), (-4, 2), (-6, 4), (-8, 6), (-9, 9), (-10, 12), (-9, 15)):         # Lunte
        a[ly + dy - 2:ly + dy + 2, lx + dx - 1:lx + dx + 3] = (*h('270d0c'), 255)
        a[ly + dy - 2:ly + dy - 1, lx + dx - 1:lx + dx + 1] = (*h('59606e'), 255)
    # Molindas Flügel, dreifach vergrößert
    l, r = lager('fluegel', fluegel_original)
    fl = np.zeros_like(a)
    drauf(fl, gross(l, 3), y0 + 30, RAND - 33)
    drauf(fl, gross(r, 3), y0 + 30, x - K + 33)
    voll = a[..., 3] > 0
    fl[voll] = a[voll]
    a = umriss(fl, '270d0c', 4)
    # Tiefe: nach unten rechts ausgezogen, zwei Töne, dann Kontur und heller Außenrand
    m = a[..., 3] > 0
    for k in range(1, 8):
        s = np.zeros_like(m)
        s[k:, k:] = m[:-k, :-k]
        a[s & ~(a[..., 3] > 0)] = (*h('5a023a' if k < 5 else '270d0c'), 255)
    a = umriss(a, '12101f', 1)
    a = umriss(a, 'ffffff', 3)
    fy, fx = ly - 10, lx + 20                                                             # Funken am Luntenende
    funkeln(a, fy, fx, 'f87420', 7)
    for d in range(-4, 5):
        for yy2, xx2 in ((fy + d, fx + d), (fy + d, fx - d)):
            a[yy2, xx2] = (*h('ffeb1a'), 255)
    funkeln(a, fy, fx, 'ffeb1a', 5)
    a[fy - 1:fy + 2, fx - 1:fx + 2] = (*h('ffffff'), 255)
    funkeln(a, fy, fx, 'ffffff', 2)
    for dy, dx in ((-9, 6), (5, 10), (-6, -9)):
        a[fy + dy:fy + dy + 2, fx + dx:fx + dx + 2] = (*h('ffeb1a'), 255)
    png('logo', schnitt(a))


# ── Heil-Herz (Beute) ─────────────────────────────────────────────────
SCHWINGE = [['....o..', '...owo.', '..owwo.', '.owwlo.', 'owwlo..', 'owlo...', '.oo....'],        # gehoben
            ['.......', '.ooooo.', 'owwwwwo', 'owwlllo', '.ollo..', '..oo...', '.......'],        # gestreckt
            ['.oo....', 'owlo...', 'owwlo..', '.owwlo.', '..owwo.', '...owo.', '....o..']]        # gesenkt


def herz_beute():
    """Heil-Herz, das besiegte Gegner fallen lassen: Molindas Herz mit weißem Plus und flatternden Flügelchen, schwebt und glitzert."""
    ZW, ZH, N = 36, 28, 8
    o = np.zeros((ZH, ZW * N, 4), np.uint8)
    fb = {'o': 'b278ed', 'w': 'ffffff', 'l': 'd6b3f9'}
    for k in range(N):
        a = np.zeros((ZH, ZW, 4), np.uint8)
        hub = (0, 0, 1, 1, 0, 0, -1, -1)[k]
        pose = (0, 1, 2, 1)[k % 4]
        s = muster(SCHWINGE[pose], fb)
        fy = 12 + hub + (-3, 0, 3)[pose]
        drauf(a, s, fy, 28)
        drauf(a, s[:, ::-1], fy, 8)
        hz = umriss(herz(15, HERZ['molinda']), 'a60f39')
        cy = 14 + hub
        drauf(a, hz, cy, 18)
        a[cy - 1, 15:20] = a[cy - 3:cy + 2, 17] = (*h('ffffff'), 255)                # Plus
        a[cy, 15:17] = a[cy, 18:20] = a[cy + 2, 17] = (*h('a60f39'), 255)             # sein Schatten
        for (y, x1), an in (((3, 29), (1, 2)), ((23, 6), (5, 6)), ((22, 30), (3,)), ((4, 5), (7,))):   # Glitzern
            if k in an:
                funkeln(a, y, x1, 'ffffff' if k == an[0] else 'fff196', 2 if k == an[0] else 1)
        o[:, k * ZW:(k + 1) * ZW] = a
    png('herz-beute', o)
    meta('herz-beute', {'sheet': 'herz-beute.png', 'frameWidth': ZW, 'frameHeight': ZH, 'frames': N, 'frameMs': 90, 'loop': True, 'layout': 'horizontal', 'reihen': ['schwebt']})


if __name__ == '__main__':
    erde()
    wolken()
    inseln()
    herzen()
    flammen()
    explosion()
    puff()
    einschlag()
    moe_explosion()
    moe_blitz()
    warnung()
    symbole()
    logo()
    herz_beute()
