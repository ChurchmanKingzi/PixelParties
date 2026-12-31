#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Area-Hintergrund „Tree of Golden Apples" backen (public/areas/tree-of-golden-apples/*.png).

Aufruf:  python3 scripts/grafik/tree_of_golden_apples.py [vorschau-ordner]

Motiv: das Kartenbild (data/card-art/native/Tree_of_Golden_Apples.png) in doppelter Aufloesung, zu den Seiten fortgesetzt: von schraeg oben der riesige Baum mit goldener Krone und
drei grossen Aepfeln auf der dunkelgruenen Wiese, rechts der Bluetenbusch, ringsum Funkelkreuze - und vor dem Stamm, von HINTEN gesehen und vom Bildrand angeschnitten,
Heragas, the Monster Slayer, mit der Loewenhaut ueber dem Kopf (dieselbe Figur an derselben Stelle auf 3-Headed Giant und Little Lyta; mit seinem Hero-Sprite abgeglichen).
Krone, Aepfel, Stamm, Busch, Seitenbaeume und Blumen aus quellen/tree-of-golden-apples/szene.png (PixelLab, Rezept: skulltop_castle.py; Detailgrad: barrel_home.py); Wiese, Schatten,
Heragas (Fellmuster der Karte) und alle Bewegungen entstehen hier.

Ebenen (Komponente `TreeOfGoldenApplesOverlay` in public/app-areas.jsx, Kunsthoehe 100):
  szene.png    320x100  Versatzstueck (deckend, alles in Ruhe)
  rand.png     196x100  98x100 links und rechts fuer sehr breite Bretter, an der Kante gespiegelt
  krone.png    120x80 x 8 Bilder untereinander (deckend, ab [KRONE]): Krone und Aepfel im Wind
  heragas.png  56x32 x 3 Bilder nebeneinander (deckend, ab [HER]): Atem
  gras.png     320x100 x 2 Bilder untereinander: Bueschel und Blumen neigen sich (Bild 0 = Ruhe, steht in der Szene)
  funkel.png   17x17 x 4 Bilder nebeneinander, 2 Zeilen (gross mit gelbem Hof, klein), blatt.png 4x4 x 4 Bilder
"""
import os, sys
import numpy as np
from PIL import Image
from area_palette import BAYER, Mischer, lab, leer, rgb, voll, weiter
import area_palette

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..', 'public', 'areas', 'tree-of-golden-apples')
W, H = 320, 100
KRONE = (102, 0, 120, 80)
HER = (132, 68, 56, 32)
yy, xx = np.mgrid[:H, :W]; B4 = BAYER[yy % 4, xx % 4]


def speichern(name, a): return area_palette.speichern(ZIEL, name, a)
def zufall(*k):
    h = 2166136261
    for v in k:
        h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
        h ^= h >> 13; h = (h * 0x5bd1e995) & 0xffffffff; h ^= h >> 15
    return (h & 0xffffff) / float(0x1000000)
def leiter(farben, t, b=None): return np.array([rgb(f) for f in farben], 'uint8')[np.clip(np.floor(t + (B4 if b is None else b)), 0, len(farben) - 1).astype(int)]
def rauschen(gx, gy, *k):
    ix, iy = xx // gx, yy // gy; fx, fy = (xx % gx) / gx, (yy % gy) / gy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    G = np.array([[zufall(i, j, *k) for i in range(W // gx + 2)] for j in range(H // gy + 2)])
    return (G[iy, ix] * (1 - fx) + G[iy, ix + 1] * fx) * (1 - fy) + (G[iy + 1, ix] * (1 - fx) + G[iy + 1, ix + 1] * fx) * fy


def wiese():
    """Dunkelgruene Wiese: grosse ruhige Flaechen, wenige hellere Flecken, Bueschel; dazu die Masken der bewegten Bueschel."""
    n = rauschen(34, 20, 3) * .7 + rauschen(13, 9, 5) * .3; s = leiter(['#18300a', '#2f4e1d', '#3a5a25'], 1.0 + np.clip((n - .56) * 4.5, 0, .8)); halme = []
    for k in range(95):
        x, y = int(zufall(k, 31) * (W - 6)) + 2, 5 + int(zufall(k, 32) * 92)
        if y < H - 1: halme.append((x, y, zufall(k, 33)))
    return s, halme


def bueschel(q, x, y, art, dx=0):
    for u, v, c in ((0, 0, '#18300a'), (1, 0, '#18300a'), (2, 0, '#18300a'), (0 + dx, -1, '#3a5a25'), (2 + dx, -1, '#5b9438' if art > .6 else '#3a5a25'), (1 + dx, -2 if art > .4 else -1, '#5b9438')):
        if 0 <= x + u < W and 0 <= y + v < H: q[y + v, x + u] = rgb(c)


def krone_setzen(a, m):
    """Krone: Blattballen der Vorlage auf die Goldleiter, Licht von oben rechts wie auf der Karte; Aepfel und ihre Blaetter mit eigenen Farben. Liefert Bild, Apfelmasken."""
    L = lab(a.astype(float))[..., 0]; K = np.array([26, 58, 72, 84, 92.0]); t = np.interp(L, K, range(5)) + np.clip(((xx - 160) / 55 - (yy - 38) / 38) * .5, -.85, .3) - .1
    linie = L < 45; f = t - np.floor(t); t = np.floor(t) + np.clip((f - .5) / .6 + .5, 0, 1)
    s = leiter(['#b62600', '#ee6428', '#f29a3e', '#fad54a', '#fff196'], np.where(linie, 0, np.maximum(t, 1.02) - .02)); aus = []
    s[m & linie] = rgb('#b62600')
    for x0, y0, x1, y1 in ((105, 23, 139, 59), (145, 33, 175, 68), (185, 25, 217, 61)):
        k = np.zeros((H, W), bool); k[y0:y1, x0:x1] = True; r, g, b = a[..., 0], a[..., 1], a[..., 2]
        frucht = k & (b < 40) & (g > 90) & (r > 170); hell = k & (r > 240) & (g > 245) & (b > 90) & (b < 150); gruen = k & (g > r) & (r < 40) & ~((g > 75) & (b > 18) & (r > 30)); stiel = k & (r < 110) & (g < 70) & (r >= g)
        fr = frucht | hell; kern = fr.copy()
        for _ in range(2): kern = weiter(kern) & k                                # Luecken (Stielansatz) schliessen
        for _ in range(2): kern = ~weiter(~kern)
        fr = (kern & ~(gruen | stiel)) | fr; q = s.copy(); rand = fr & (g < 150) & (r < 215)
        ys, xs = np.nonzero(fr); cx, cy, rx, ry = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, (xs.max() - xs.min() + 1) / 2, (ys.max() - ys.min() + 1) / 2
        e = np.hypot((xx - cx - 3.0) / rx, (yy - cy + 2.6) / ry); s[fr] = leiter(['#c68206', '#f9ac20', '#f8ca21', '#ffeb1a'], 3.75 - np.clip(e, 0, 2) * 2.1)[fr]; s[fr & hell] = rgb('#fff8e8'); s[rand] = rgb('#aa5300')
        s[gruen] = leiter(['#0f2412', '#167927', '#20ac37'], np.interp(g + 0.0, [20, 78, 140], [0, 1, 2]) - .3)[gruen]; s[stiel] = np.where((r > 85)[..., None], rgb('#6b4a2a'), rgb('#3a2412')).astype('uint8')[stiel]; aus.append((fr | gruen | stiel) & m)
    return s, aus


def heragas(grund):
    """Heragas von hinten mit der Loewenhaut: seine Pixel aus den Karten (Little Lyta: mit Schultern; Traene aus Tree of Golden Apples ersetzt), kantentreu verdoppelt (EPX), dann schattiert."""
    N = os.path.join(HIER, '..', '..', 'data', 'card-art', 'native'); lad = lambda n: np.asarray(Image.open(os.path.join(N, n)).convert('RGB')).astype(int)
    l, t_ = lad('Little_Lyta_the_Amazon_Princess.png'), lad('Tree_of_Golden_Apples.png'); q = l[38:51, 28:48].copy()
    tr = (q[..., 2] > 150) & (q[..., 2] > q[..., 0]); q[tr] = t_[40:53, 28:48][tr] if t_[40:53].shape[0] == 13 else np.vstack([t_[40:51], t_[49:51]])[:, 28:48][tr]
    G = ['#311402', '#7d3911', '#9d612f', '#ca874e', '#e0c085', '#f7e0b5', '#f4ae64']; K = np.array([[49, 25, 0], [106, 32, 0], [160, 98, 38], [192, 128, 62], [217, 162, 102], [253, 215, 165], [248, 186, 120]])
    ix = ((q[:, :, None] - K) ** 2).sum(-1).argmin(-1); ix[(q[..., 1] > q[..., 0] + 6)] = -1; ix[:9, [0, 1, 2, 3, 4]] = np.where(ix[:9, :5] == 0, 0, -1)
    p = np.pad(ix, 1, constant_values=-1); o = np.repeat(np.repeat(ix, 2, 0), 2, 1); A, B, C, D = p[:-2, 1:-1], p[1:-1, 2:], p[1:-1, :-2], p[2:, 1:-1]
    for (dy, dx), (m1, m2, n1, n2) in {(0, 0): (C, A, D, B), (0, 1): (A, B, C, D), (1, 0): (D, C, B, A), (1, 1): (B, D, A, C)}.items():
        k = (m1 == m2) & (m1 != n1) & (m2 != n2); o[dy::2, dx::2][k] = m1[k]
    h, w = HER[3], HER[2]; X0, YS = 8, 21; o[22:] = np.where(np.abs(np.arange(40) - 19.5) < 11, o[22:], -1); v, u = np.mgrid[:h, :w]; b4 = BAYER[(v + HER[1]) % 4, (u + HER[0]) % 4]; aus = []; cx = X0 + 19.5
    fell = np.full((h, w), -1); fell[2:28, X0:X0 + 40] = o
    for i in range(3):
        q = grund.copy(); ab = (0, 1, 1)[i]; m = (((u - cx - 5) / 25) ** 2 + ((v - 31) / 7) ** 2 < 1) & ((u + v) % 2 == 0); q[m] = rgb('#18300a')
        for s_ in (-1, 1):                                                       # breite Schultern und Oberarme (wie sein Hero-Sprite)
            d = (u - cx) * s_; ob = YS + 1.0 + np.clip(d - 12, 0, 20) ** 2 * .085; form = (d > 0) & (d < 22) & (v >= ob); rand = form & ((d >= 21) | (v < ob + 1)); falte = form & (np.abs(d - 14.5) < .6) & (v > YS + 6)
            t = 2.5 - np.clip((d * s_ * -1 + 22) / 44, 0, 1) * 1.5 - np.clip((v - ob) / 11, 0, 1) * .8; q[form] = leiter(['#8e503a', '#c7855b', '#f4ae64', '#f7e0b5'], t, b4)[form]; q[rand] = rgb('#311402'); q[falte] = rgb('#8e503a')
        g = np.roll(fell, ab, 0); lang = 27 + ab + np.array([1, 2, 0, 2, 3, 1])[(u + 1) % 6] - (np.abs(u - cx) > 8) * 1; zott = (np.abs(u - cx) < 10.5) & (v > 24) & (v <= lang)      # Zotteln ueber dem Ruecken
        q[zott] = leiter(['#7d3911', '#9d612f', '#ca874e'], np.where((u + 1) % 6 == 4, 1.6, .7) + (u - cx) / 30, b4)[zott]; q[zott & ((v == lang) | (np.abs(u - cx) > 9))] = rgb('#311402')
        # Rundung: links und unten eine Stufe dunkler, oben rechts eine heller (gerastert, nie auf der Kontur)
        e = np.hypot((u - cx - 2) / 14, (v - ab - 11) / 16); st = np.where(e > 1 + b4 * .35 - .17, -1, np.where(e < .55 - b4 * .4, 1, 0)); tief = np.array([0, 0, 1, 2, 3, 4, 3]); hoch = np.array([0, 1, 3, 4, 5, 5, 5])
        f = np.where(g > 0, np.where(st < 0, tief[g], np.where((st > 0) & (g > 1), hoch[g], g)), g); m = g >= 0; q[m] = np.array([rgb(c) for c in G], 'uint8')[f[m]]; aus.append(q)
    return aus


def main():
    a = np.asarray(Image.open(os.path.join(HIER, 'quellen', 'tree-of-golden-apples', 'szene.png')).convert('RGB')).astype(int); a[:, 319] = a[:, 318]
    s, halme = wiese(); gr = (np.abs(a - np.array([48, 84, 24])).max(-1) < 26)                                      # Wiese der Vorlage
    # Krone = alles, was die Wiese im Kasten nicht von aussen erreicht
    x0, y0, w, h = KRONE; aussen = np.zeros((H, W), bool); st = [(x0, y) for y in range(80)] + [(216, y) for y in range(76)] + [(x, 77) for x in range(x0, 217)]; warm = (a[..., 0] - a[..., 2] > 70) & (a[..., 0] > 150)
    innen = (xx >= x0) & (xx < 217) & (yy < 78); gm = (gr | (a.max(-1) < 78)) & ~((a[..., 1] - a[..., 0] > 40) & (a[..., 2] < 14)) & ~((a[..., 2] < 14) & (a[..., 0] < 24))
    while st:
        x, y = st.pop()
        if not (innen[y, x]) or aussen[y, x] or not gm[y, x]: continue
        aussen[y, x] = True; st += [(x + e, y) for e in (-1, 1) if 0 <= x + e < W] + [(x, y + e) for e in (-1, 1) if 0 <= y + e < H]
    kr = innen & ~aussen & (yy < 78); stamm = (xx > 130) & (xx < 193) & (yy > 74) & ~gr & (a[..., 0] >= a[..., 1]) & ~((warm) & (a[..., 0] > 200)); kr &= ~stamm; kr[76:] &= warm[76:]; kr[60:, 214:] = False; kr[56:, 215:] = False
    # uebrige Dinge samt dunkler Kontur
    ding = ~gr & ~kr & ~stamm & ~((xx > 100) & (xx < 217) & (yy < 100)); 
    for _ in range(4): ding |= weiter(ding) & (a.sum(-1) < 150) & ~kr & ~((xx > 100) & (xx < 217))
    zu = ding.copy()
    for _ in range(2): zu = weiter(zu)
    for _ in range(2): zu = ~weiter(~zu)
    ding |= zu & ~kr & ~((xx > 100) & (xx < 217)); frei = weiter(weiter(ding | kr))
    for x, y, art in halme:
        if not frei[max(0, y - 2):y + 1, x:x + 3].any(): bueschel(s, x, y, art)
    dunkel = np.array(rgb('#18300a'), 'uint8')
    for k, d in ((1, 1.0), (2, .7), (3, .45)):
        m = np.roll(np.roll(ding, k, 1), k // 2 + 1, 0) & (d > B4) & (xx > 3); s[m] = dunkel
    e = np.hypot((xx - 150) / 62, (yy - 78) / 17); s[np.clip(1.35 - e, 0, 1) > B4] = dunkel                       # Schatten der Krone
    bunt = Mischer(['#0f2412', '#18300a', '#2f4e1d', '#3a5a25', '#5b9438', '#80bf59', '#fff196', '#ffffff', '#f8b4df', '#f174ab', '#ec2d62', '#b21a29', '#4e82cb', '#b4cff8', '#fad54a', '#3a2412', '#6b4a2a', '#9d612f'], .7)
    borke = Mischer(['#311402', '#3a2412', '#5a341a', '#6b4a2a', '#9d612f', '#ca874e'], .4); bild = Image.fromarray(a.astype('uint8')); s[ding] = bunt(bild)[ding]
    laub = ding & (a[..., 1] >= a[..., 0] - 4) & (a[..., 2] < a[..., 1] * .56) & ~((yy > 73) & (yy < 97) & (((xx > 58) & (xx < 94)) | ((xx > 252) & (xx < 284)))); L = lab(a.astype(float))[..., 0]; t = np.interp(L, [22, 32, 38, 57, 76], range(5)); f = t - np.floor(t); t = np.floor(t) + np.clip((f - .5) / .7 + .5, 0, 1); s[laub] = leiter(['#18300a', '#2f4e1d', '#3a5a25', '#5b9438', '#80bf59'], t)[laub]; s[stamm] = borke(bild)[stamm]
    braun = (s[..., 0].astype(int) > s[..., 1].astype(int) + 14) & ding; braun[:, 60:255] = False                  # Staemme der Seitenbaeume bis ins Laub fuehren
    for y in range(H - 2, 8, -1):
        z = braun[y + 1] & ~braun[y] & laub[max(0, y - 7):y].any(0) & (s[y].sum(-1) < 170); n = np.nonzero(z)[0]
        for u in n: z[u:u + 7] |= (n > u).any() and n[n > u].min() - u < 7 and np.arange(u, min(W, u + 7)) < n[n > u].min()
        s[y, z] = rgb('#3a2412'); braun[y] |= z
    boden = s.copy(); k, aepfel = krone_setzen(a, kr); s[kr] = k[kr]
    # Krone ohne Aepfel (Loecher aus den Nachbarn fuellen), dann je Bild zeilenweise versetzt; die Aepfel schwingen als Ganzes
    leerkr = k.copy(); offen = np.any(aepfel, 0); da = kr & ~offen
    for _ in range(24):
        for ax, r in ((1, 1), (1, -1), (0, 1), (0, -1)):
            n = np.roll(da, r, ax) & offen & ~da; leerkr[n] = np.roll(leerkr, r, ax)[n]; da |= n
    voll_kr = da | kr; blatt = np.zeros((h * 8, w, 3), 'uint8'); X = lambda y, i: int(round((1.5 - y / 80 * .8) * np.sin(i / 8 * 2 * np.pi - y * .035)))
    for i in range(8):
        q = boden.copy(); decke = np.zeros((H, W), bool); loch = decke.copy(); obst = decke.copy()
        for y in range(80):
            d = X(y, i); z = np.roll(voll_kr[y], d); q[y][z] = np.roll(leerkr[y], d, 0)[z]; decke[y] = z; loch[y] = np.roll(offen[y], d) & z
        for m in aepfel:
            ys = np.nonzero(m.any(1))[0]; d = X(int(ys.mean()), i - .7); mm = np.roll(m, d, 1); q[mm] = np.roll(k, d, 1)[mm]; obst |= mm
        kante = loch & ~obst & weiter(~(decke | obst)); q[kante] = rgb('#b62600')                       # hinter einem Apfel hervorkommender Kronenrand behaelt seine Kontur
        blatt[i * h:(i + 1) * h] = q[y0:y0 + h, x0:x0 + w]
    s[y0:y0 + h, x0:x0 + w] = blatt[:h]
    x, y, hw, hh = HER; bilder = heragas(s[y:y + hh, x:x + hw]); s[y:y + hh, x:x + hw] = bilder[0]; speichern('heragas.png', np.hstack(bilder))
    speichern('krone.png', blatt); speichern('szene.png', s); speichern('rand.png', np.hstack([s[:, :98][:, ::-1], s[:, -98:][:, ::-1]]))
    # Halme: nur die geaenderten Pixel
    g = leer(W, H * 2)
    for i, dx in enumerate((0, 1)):
        for x_, y_, art in halme:
            if frei[max(0, y_ - 2):y_ + 1, x_:x_ + 4].any() or (x_ > 128 and x_ < 190 and y_ > 66) or np.hypot((x_ - 150) / 62, (y_ - 78) / 17) < 1.3: continue
            neu = np.zeros((H, W, 3), 'uint8'); neu[:] = boden
            neu[y_ - 2:y_, x_:x_ + 3] = rgb('#2f4e1d'); bueschel(neu, x_, y_, art, dx); t = neu[y_ - 2:y_ + 1, x_:x_ + 4]; g[i * H + y_ - 2:i * H + y_ + 1, x_:x_ + 4] = np.dstack([t, np.full(t.shape[:2], 255, 'uint8')])
    speichern('gras.png', g)
    # Funkelkreuze der Karte: gross (gelber Hof, orange Spitzen), klein (orange Spitzen)
    f = leer(68, 34); c = 8; O, G1, G2, WE = voll('#ff9b3a'), voll('#fad54a'), voll('#fff196'), voll('#ffffff')
    for z, stufen in ((0, ((2, 0), (5, 1), (8, 3), (5, 2))), (1, ((1, 0), (3, 0), (4, 1), (2, 0)))):
        for i, (lang, hof) in enumerate(stufen):
            q = f[z * 17:z * 17 + 17, i * 17:i * 17 + 17]; vv, uu = np.mgrid[:17, :17]; r = np.abs(uu - c) + np.abs(vv - c); q[r <= hof] = G1 if z == 0 else O; q[r <= hof - 1] = G2
            for d in range(-lang, lang + 1): col = O if abs(d) > lang - (2 if lang > 3 else 1) and lang > 1 else WE; q[c, c + d] = col; q[c + d, c] = col
    speichern('funkel.png', f)
    b = leer(16, 4); F = {'d': '#ee6428', 'g': '#f29a3e', 'h': '#fad54a'}
    for i, z in enumerate((('..hh', '.hgd', 'gd..', '....'), ('....', 'hhg.', '.ggd', '....'), ('hh..', 'dgh.', '..dg', '....'), ('.h..', '.hg.', '.gd.', '..d.'))):
        for v_, r in enumerate(z):
            for u_, ch in enumerate(r):
                if ch != '.': b[v_, i * 4 + u_] = voll(F[ch])
    speichern('blatt.png', b)
    if len(sys.argv) > 1:
        o = sys.argv[1]; os.makedirs(o, exist_ok=True); L = lambda n: Image.open(os.path.join(ZIEL, n)).convert('RGBA')
        for i in range(2):
            z = L('szene.png')
            def leg(b_, x_, y_): z.paste(b_, (x_, y_), b_)
            if i: leg(L('gras.png').crop((0, H, W, 2 * H)), 0, 0); leg(L('krone.png').crop((0, 2 * h, w, 3 * h)), x0, y0); leg(L('heragas.png').crop((56, 0, 112, 32)), HER[0], HER[1])
            for j, (cx, cy, gr_) in enumerate(((7, 4, 0), (35, 4, 1), (70, 4, 1), (8, 21, 1), (26, 17, 0), (49, 9, 0), (33, 30, 1), (67, 19, 0), (18, 41, 0), (58, 41, 1))): leg(L('funkel.png').crop((34, 0 if gr_ else 17, 51, 17 if gr_ else 34)), 84 + cx * 2 - 8, cy * 2 - 8)
            z.resize((1920, 600), 0).save(os.path.join(o, 'bild%d.png' % i))


if __name__ == '__main__':
    main()
