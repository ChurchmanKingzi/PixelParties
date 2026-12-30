# -*- coding: utf-8 -*-
"""MOE Wars: Figuren-Sheets backen (Molinda und Monami von hinten, die „Cute“-Creatures in acht Flugrichtungen, Monia als Ramme, MOE Bomb).

    python3 arcade/moe-wars/tools/figuren.py [name …]      → arcade/moe-wars/sprites/*.png + *.json
    (name = katzen, hunde, hasen, voegel, phoenix, monia, molinda, monami, bombe; ohne Namen alle)

FORMAT (gemeinsam für alle Arcade-Spiele, passt zu data/hero-animations/*.json und data/creature-animations/*.json):
Spalten = Frames, Zeilen = `reihen` (bei acht Richtungen `r0`…`r7`: 0 = nach rechts, dann im Uhrzeigersinn in 45°-Schritten, also
2 = nach unten zum Betrachter, 4 = links, 6 = nach oben mit dem Rücken zum Betrachter). Der Körpermittelpunkt liegt in der Bildmitte.
Alles sind ganze Pixel in den Farben der Kartenfiguren; Alpha ist nur 0 oder 255.

HERKUNFT: So viel wie möglich sind Originalpixel der Kartenfiguren – die Idle-Sheets aus data/…-animations/ und Einzelposen aus dem
Sprite-Archiv (Kopien in tools/quellen/, damit das Skript ohne das Archiv läuft). Was je Figur Original und was ergänzt ist, steht im
Kommentar über ihrem Abschnitt. Diagonale Richtungen ohne eigene Originalpose entstehen aus der geraden Ansicht durch Lehnen und Kippen
(ganze Zeilen bzw. Spalten verschieben, `schraeg`) – so wie das Original selbst die Flügel aufrecht lässt und nur den Körper neigt.
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HIER, '..', '..', '..'))
AUS = os.path.normpath(os.path.join(HIER, '..', 'sprites'))


# ── Helfer ────────────────────────────────────────────────────────────
def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def leer(h, w):
    return np.zeros((h, w, 4), np.uint8)


def raster(text, farben):
    z = [r for r in text.strip('\n').split('\n')]
    w = max(len(r) for r in z)
    a = leer(len(z), w)
    for y, r in enumerate(z):
        for x, c in enumerate(r):
            if c not in '. ':
                a[y, x] = (*rgb(farben[c]), 255)
    return a


def leg(ziel, a, x, y):
    """a mit linker oberer Ecke (x, y) über ziel legen; was herausragt, ist ein Fehler."""
    h, w = a.shape[:2]
    ys, xs = np.nonzero(a[..., 3])
    if len(ys) == 0:
        return
    x, y = int(round(x)), int(round(y))
    if ys.min() + y < 0 or xs.min() + x < 0 or ys.max() + y >= ziel.shape[0] or xs.max() + x >= ziel.shape[1]:
        raise RuntimeError('Pixel außerhalb der Leinwand: %s' % ((x, y, w, h, ziel.shape),))
    ziel[ys + y, xs + x] = a[ys, xs]


def spiegel(a):
    return a[:, ::-1].copy()


def sheet(d, n):
    p = os.path.join(ROOT, 'data', d + '-animations', n)
    m = json.load(open(p + '.json', encoding='utf-8'))
    im = np.array(Image.open(p + '.png').convert('RGBA'))
    w = m['frameWidth']
    return [im[:, k * w:(k + 1) * w].copy() for k in range(m['frames'])]


def quelle(name):
    """Original aus tools/quellen/ (Kopie aus dem Sprite-Archiv, damit das Skript ohne das zweite Repo läuft)."""
    return np.array(Image.open(os.path.join(HIER, 'quellen', name + '.png')).convert('RGBA'))


def farbmaske(a, farben):
    m = np.zeros(a.shape[:2], bool)
    for c in farben:
        c = rgb(c)
        m |= (a[..., 0] == c[0]) & (a[..., 1] == c[1]) & (a[..., 2] == c[2]) & (a[..., 3] > 0)
    return m


def nur(a, m):
    b = a.copy()
    b[~m] = 0
    return b


def scale2x(a):
    h, w = a.shape[:2]
    p = np.pad(a, ((1, 1), (1, 1), (0, 0)))
    v = p.view(np.uint32)[..., 0]
    P, A, B, C, D = v[1:-1, 1:-1], v[:-2, 1:-1], v[1:-1, 2:], v[1:-1, :-2], v[2:, 1:-1]
    o = np.zeros((h * 2, w * 2), np.uint32)
    o[0::2, 0::2] = np.where((C == A) & (C != D) & (A != B), A, P)
    o[0::2, 1::2] = np.where((A == B) & (A != C) & (B != D), B, P)
    o[1::2, 0::2] = np.where((D == C) & (D != B) & (C != A), C, P)
    o[1::2, 1::2] = np.where((B == D) & (B != A) & (D != C), D, P)
    return o[..., None].copy().view(np.uint8)


def drehe(a, grad, um=None, groesse=None):
    """Drehung im Uhrzeigersinn ohne Mischfarben: 90°-Schritte verlustfrei, sonst über 8-fache Scale2x-Vergrößerung (RotSprite)."""
    h, w = a.shape[:2]
    um = um or (w / 2, h / 2)
    n = groesse or (int(math.ceil(math.hypot(h, w))) + 2)
    if isinstance(n, int):
        n = (n, n)
    gross = scale2x(scale2x(scale2x(a)))
    r = math.radians(grad)
    co, si = math.cos(r), math.sin(r)
    o = leer(n[1], n[0])
    yy, xx = np.mgrid[0:n[1], 0:n[0]]
    dx, dy = xx + .5 - n[0] / 2, yy + .5 - n[1] / 2
    sx, sy = um[0] + dx * co + dy * si, um[1] - dx * si + dy * co
    ix, iy = np.floor(sx * 8 + 1e-6).astype(int), np.floor(sy * 8 + 1e-6).astype(int)
    ok = (ix >= 0) & (iy >= 0) & (ix < w * 8) & (iy < h * 8)
    o[ok] = gross[iy[ok], ix[ok]]
    return o


def speichern(name, reihen, ms, mehr):
    """reihen: Liste (Name, [Frames]); alle Frames werden mittig auf dieselbe Größe gebracht und gemeinsam beschnitten."""
    alle = [f for _, fr in reihen for f in fr]
    H, W = max(f.shape[0] for f in alle), max(f.shape[1] for f in alle)
    H += H % 2
    W += W % 2

    def mitte(f):
        o = leer(H, W)
        y, x = (H - f.shape[0]) // 2, (W - f.shape[1]) // 2
        o[y:y + f.shape[0], x:x + f.shape[1]] = f
        return o
    reihen = [(n, [mitte(f) for f in fr]) for n, fr in reihen]
    m = np.any([f[..., 3] > 0 for _, fr in reihen for f in fr], axis=0)
    ys, xs = np.nonzero(m)
    ry = int(min(ys.min(), H - 1 - ys.max()))          # gleichmäßig beschneiden: die Mitte bleibt die Mitte
    rx = int(min(xs.min(), W - 1 - xs.max()))
    fw, fh = W - 2 * rx, H - 2 * ry
    n = max(len(fr) for _, fr in reihen)
    o = leer(fh * len(reihen), fw * n)
    for z, (_, fr) in enumerate(reihen):
        for k in range(n):
            o[z * fh:(z + 1) * fh, k * fw:(k + 1) * fw] = fr[k % len(fr)][ry:H - ry, rx:W - rx]
    os.makedirs(AUS, exist_ok=True)
    Image.fromarray(o).save(os.path.join(AUS, name + '.png'), optimize=True)
    d = {'sheet': name + '.png', 'frameWidth': fw, 'frameHeight': fh, 'frames': n, 'frameMs': ms, 'loop': True,
         'layout': 'horizontal', 'reihen': [r for r, _ in reihen]}
    d.update(mehr)
    with open(os.path.join(AUS, name + '.json'), 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print('%-20s %d×%d, %d Frames, %d Reihen' % (name, fw, fh, n, len(reihen)))


# ── Cute Cat ──────────────────────────────────────────────────────────
# Originalposen: sitzend von vorn mit Flügelschlag (Idle-Sheet der Karte), schräg nach oben fliegend im Profil („Trial of Annoyance“,
# 14×15) und der flach gestreckte Kater (Kartenbild „Cute Cat“, 20×10). Die Raster unten sind diese Posen Pixel für Pixel, ohne die
# Flügel; wo im Original ein Flügel den Körper verdeckt, ist mit Fellfarbe ergänzt. NEU ist nur die Rückenansicht (Vorderansicht ohne
# Gesicht, mit Schwanz). Flügel in allen Ansichten: die Phasen des Idle-Sheets.
KATZE = {'C': '390820', 'E': 'ffacff', 'G': 'e66ae6', 'H': 'eed5ff', 'I': 'fff6ff', 'J': 'c59cf6', 'K': '297b00', 'L': '184100',
         'M': 'd5b4ff', 'N': 'ac7bee', 'O': '944ad5', 'S': '000000'}
KATZE_K = {
    # von vorn (Idle, nur Kopf und Vorderbeine: die Katze kommt genau auf den Betrachter zu)
    's': '''
...C..C..
..CECCEC.
..CGHHGC.
.CHHIIJC.
CHIKIIKC.
CJILIILHC
CJEIMJHC.
.CJJNOC..
CHIIIJC..
CHHIHJHC.
.CICCIC..
.CC.CCC..''',
    # von hinten (neu): Umriss der Vorderansicht gespiegelt, Hinterkopf, Schwanz
    'n': '''
..C..C...
.CHCCHC..
.CHHHHC..
.CJIIIHC.
.CIIIIIHC
CHIIIIIJC
.CHIIIHJC
..CJHHJC.
..CJIIIHC
.CHJICIHC
..CICHCIC
..CCCICC.
....CIC..
.....C...''',
    # Profil, schräg nach oben rechts (Original 14×15)
    'ne': '''
..........C...
.........CEC..
........CHGC..
.C.....CJIIHC.
CIC...CCIIIKC.
CHC..CHHHIILMC
.CHCCHIIJIIIJC
..CHHIIIIHJCC.
..CJIIIIIIC...
..CJIIHIIHC...
..CIHCCCIC....
..CIC.CIC.....
..CC...CC.....''',
    # gestreckt nach links (Original 20×10)
    'w': '''
CCC.....C.C.........
CEGCCHCCHCIC........
.CEHIIHOOIIC........
..CISIIHJHIIC..CC...
.CCHSIIIJHCIHCCHIC..
CECHIIMIICHHIIICCHC.
CCCHSHJHIHCIHIIHHCIC
...CCCCCCICCICHCCCHC
.........CCIC.CI.CCC
..........CC......CC''',
}

# ── Cute Dog ──────────────────────────────────────────────────────────
# Original gibt es nur die Seitenansicht (Kartenbild, Idle-Sheet). Sie wird Pixel für Pixel übernommen; der Flügel schwingt um die Schulter
# (im Original hängt er gefaltet am Rücken, das ist Phase 0). NEU gezeichnet nach dem Profil und nur in seinen Farben: von vorn, von
# hinten und die beiden Dreiviertelansichten – spitze, geknickte Ohren, Auge weiß mit Blaugrau und Schwarz, schwarze Nase, dunkelrotes
# Maul, rosa Wangenpixel, schlanke Beine, Ringelschwanz mit dunklem Umriss.
HUND = {'A': '665a3e', 'B': 'eee6b4', 'C': 'cdc594', 'D': '413100', 'E': '3a4557', 'F': 'ffffff', 'G': '15120b', 'H': 'd7739e',
        'I': '660000', 'J': '7a0000', 'K': 'aca47b', 'L': '3e0000', 'M': '94835a'}
HUND_K = {
    's': '''
.AA......AA.
.ABA....ABA.
..ACA..ACA..
.ABBAAAABBA.
ABBBBBBBBBBA
ABEFBBBBFEBA
ACGFBBBBFGCA
AHBBBGGBBBHA
.ACBBIJBBCA.
..AACLLCAA..
..ACBBBBCA..
.ABCBBBBCBA.
.ABKBBBBKBA.
.ABACKKCABA.
.ABA.AA.ABA.
.ACA....ACA.
.AAA....AAA.''',
    'n': '''
.AA......AA.
.ABA....ABA.
..ACA..ACA..
.ABBAAAABBA.
ABBBBBBBBBBA
ABBBBBBBBBBA
ACBBBBBBBBCA
ACCBBBBBBCCA
.ACCCDDDCCA.
..AADBBCDA..
..ADBDDBCD..
.ABDCDKDBDA.
.ABKDBCDKBA.
.ABACDDCABA.
.ABA.AA.ABA.
.ACA....ACA.
.AAA....AAA.''',
    # Dreiviertel von vorn, Kopf nach links unten, Körper schräg dahinter
    'sw': '''
..AA....A.......
..ABA..ABA......
...ACA.ACA......
..ABBAAABA......
.ABBBBBBBA..DDD.
.AEFBBBFEA.DBBCD
GGGFBBBFGCA.DDCD
GBBBBBBHBCA..DCD
.IJIBBBBCAAAADCD
..LLAACCABBBBCD.
....ACBBCBBBBKD.
....ABBBCBBBCKD.
....ABKBACKKACD.
....ABA.A..ABCD.
....ACA....ACKD.
....AAA....DDD..''',
    # Dreiviertel von hinten, Kopf nach links oben
    'nw': '''
..AA....A.......
..ABA..ABA......
...ACA.ACA......
..ABBAAABA......
.ABBBBBBBA.DDD..
GABBBBBBBADBBCD.
GBBBBBBBCADCDBD.
.ACBBBBCCA.DDCD.
..AACCCCAAAADCD.
....ACBBBBBBCD..
....ABBBBBBBKD..
....ABBCBBBCKD..
....ABKAACKACD..
....ABA...ABCD..
....ACA...ACKD..
....AAA...DDD...''',
}


# ── Cute Bunny ────────────────────────────────────────────────────────
# Vorbild ist die schräg fliegende Originalpose (Kartenbild „Cute Bunny“, 28×19): die Flügel bleiben aufrecht wie in der Idle und liegen
# dicht beieinander VOR dem Körper, nur der Körper legt sich in die Flugrichtung. Raster 'w' ist dieser Körper Pixel für Pixel (unter den
# Flügeln mit Fell ergänzt). NEU: die Rückenansicht (Vorderansicht ohne Gesicht, mit Blume).
HASE = {'E': '1f2439', 'F': 'dce1f5', 'G': 'ffb3d4', 'H': 'b7c1ea', 'I': 'eceff9', 'J': '8e9fdf', 'K': 'd7739e', 'L': 'f0f3fb',
        'M': '000100', 'N': 'f4f5fb', 'O': 'cccccc', 'P': 'ffffff', 'Q': 'c8d0ef', 'R': 'd6dcf3', 'S': '7488d7'}
HASE_K = {
    'w': '''
.......EEEE....
......EFFGE....
.....EFGGEHE...
....EFGEEGHE...
...EFHEHFIIE...
..EHFFFIIIIE...
.EHFFJIIIIIIE..
EKFKHLLIIIIIIE.
MMFGLNLIILIIIIE
MMILLGIIJIIIFE.
OPIIIIIQJJFIHE.
OPHRHRHEEFFHE..
.EJEEREHFFEE...
.EE..EEEEE.....''',
    # von hinten (neu); Farben der Idle: F = f0f3fb usw. über HASE_N
    'n': '''
EEEE....EEEE.
EGFFE..EFFGE.
.EFFE..EFFE..
..EFGEEGFE...
..EGFIIFGE...
.EGFFFFFFGE..
.EFFFFFFFFE..
EGFFFFFFFFGE.
EGFFFFFFFFGE.
EGGFFIIFFGGE.
.ELGIOOIGLE..
..EMIOOIME...
..ELEIIELE...
..EE.EE.EE...''',
}
HASE_N = {'E': '1f2439', 'F': 'f0f3fb', 'G': 'd6dcf3', 'I': 'b7c1ea', 'L': '8e9fdf', 'M': '7488d7', 'O': 'ffffff'}
HASE_FL = ['000000', '404040', '333333', '262626']
SCHLAG14 = (0, 2, 4, 5, 7, 9, 11, 12)                 # acht Phasen aus dem 14-Bilder-Schlag der Idle


def hasen():
    idle = sheet('creature', 'cute-bunny')
    W, H = 60, 44
    an = {k: [] for k in ('s', 'sw', 'w', 'nw', 'n')}
    vorn = idle[0].copy()
    vorn[farbmaske(vorn, HASE_FL)] = 0
    vorn = vorn[7:21, 15:28]                          # Körper der Idle ohne Flügel, 13×14
    hinten = raster(HASE_K['n'], HASE_N)
    liegt = raster(HASE_K['w'], HASE)
    for p, k in enumerate(SCHLAG14):
        f = idle[k]
        fl = nur(f, farbmaske(f, HASE_FL))
        li, re = fl.copy(), fl.copy()
        li[:, 21:] = 0
        re[:, :21] = 0
        hub = HUB8[p]
        o = leer(H, W)
        leg(o, f, 9, 10)                               # nach vorn: das Idle-Bild selbst
        an['s'].append(o)

        def bild(koerper, kx, ky, lx, rx, fy=0):
            o = leer(H, W)
            leg(o, koerper, kx, ky + hub)
            leg(o, li, lx, 10 + fy + hub)
            leg(o, re, rx, 10 + fy + hub)
            return o
        # nach links: Originalpose, Flügel wie dort 3 px auseinander vor dem Körper
        an['w'].append(bild(liegt, 23, 15, 9 + 3, 9 - 4, 0))
        an['n'].append(bild(hinten, 9 + 15, 10 + 7, 9, 9))
        # Diagonalen: gerade Ansicht, in die Flugrichtung gelehnt und in die Kurve gelegt
        an['sw'].append(schraeg(an['s'][-1], -.25, -.12, 30, 22))
        an['nw'].append(schraeg(an['n'][-1], .25, -.12, 30, 22))
    richtungen('cute-bunny-flug', an, 55, {'creature': 'Cute Bunny'})


def dunkler(a, karte):
    """Farben nach Karte ersetzen (fernere Flügel, Farbvarianten)."""
    o = a.copy()
    for alt, neu in karte.items():
        o[farbmaske(a, [alt])] = (*rgb(neu), 255)
    return o


KATZE_FL = ['3f3e40', 'c4c9cc', 'a3a1a6', '848286']
SCHLAG8 = (0, 1, 3, 4, 6, 7, 9, 10)                    # acht Phasen aus dem 12-Bilder-Schlag der Idle
HUB8 = (0, 0, -1, -1, -1, 0, 1, 1)


def richtungen(name, an, ms, mehr):
    """an: Ansichten 'e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne' als Framelisten; fehlende linke/rechte entstehen durch Spiegeln."""
    paar = {'e': 'w', 'se': 'sw', 'ne': 'nw', 'w': 'e', 'sw': 'se', 'nw': 'ne'}
    reihen = []
    for d, v in enumerate(('e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne')):
        reihen.append(('r%d' % d, an[v] if v in an else [spiegel(f) for f in an[paar[v]]]))
    speichern(name, reihen, ms, dict(mehr, richtungen=8))
    return reihen


def katzen():
    idle = sheet('creature', 'cute-cat')
    W, H = 40, 34
    an = {k: [] for k in ('se', 's', 'n', 'ne', 'w')}
    for p, k in enumerate(SCHLAG8):
        f = idle[k]
        fl = nur(f, farbmaske(f, KATZE_FL))
        li, re = fl.copy(), fl.copy()
        li[:, 14:] = 0                                 # linker Flügel: Gelenk bei (13, 11)
        re[:, :14] = 0
        hub = HUB8[p]
        # schräg nach vorn: das Idle-Bild selbst
        o = leer(H, W)
        leg(o, f, 4, 6)
        an['se'].append(o)
        # genau nach vorn: beide Flügel hinter Kopf und Vorderbeinen
        o = leer(H, W)
        leg(o, li, 3, 6 + hub)
        leg(o, re, 3, 6 + hub)
        leg(o, raster(KATZE_K['s'], KATZE), 16, 12 + hub)
        an['s'].append(o)
        # nach hinten: Flügel sitzen auf dem Rücken, also vor dem Körper
        o = leer(H, W)
        leg(o, raster(KATZE_K['n'], KATZE), 16, 11 + hub)
        leg(o, li, 2, 5 + hub)
        leg(o, spiegel(li), 7, 5 + hub)
        an['n'].append(o)
        # Profil schräg nach oben: ein Flügel, er zeigt nach hinten
        o = leer(H, W)
        leg(o, raster(KATZE_K['ne'], KATZE), 14, 10 + hub)
        leg(o, li, 14 + 6 - 13, 10 + 6 - 11 + hub)
        an['ne'].append(o)
        # gestreckt nach links
        o = leer(H, W)
        leg(o, raster(KATZE_K['w'], KATZE), 9, 13 + hub)
        leg(o, spiegel(li), 9 + 12 - 17, 13 + 1 - 11 + hub)
        an['w'].append(o)
    reihen = richtungen('cute-cat-flug', an, 60, {'creature': 'Cute Cat'})
    # Minis stärkere Katzen: Fell, Ohren und Flügel umgefärbt
    VAR = {
        'cute-cat-rot': ('Cute Cat (red, fast)', {'fff6ff': 'ffdada', 'eed5ff': 'ff9a9a', 'd5b4ff': 'ff8080', 'c59cf6': 'e94e53', 'ac7bee': 'c0141c', '944ad5': '8c0014',
                                      'ffacff': 'fff196', 'e66ae6': '8c0014', '297b00': 'ffdd00', '184100': 'c68206', '390820': '3a0000', 'c4c9cc': 'ff8566', 'a3a1a6': 'd9483a', '848286': 'a3202a', '3f3e40': '4b0a10'}),
        'cute-cat-gold': ('Cute Cat (gold, spread)', {'fff6ff': 'fffbd2', 'eed5ff': 'ffe469', 'd5b4ff': 'ffd61a', 'c59cf6': 'f9ac20', 'ac7bee': 'be680e', '944ad5': '8b5b04',
                                       'ffacff': 'ff9b3a', 'e66ae6': 'cf5f00', '297b00': '1788bd', '184100': '02398c', '390820': '4a2a10', 'c4c9cc': 'fff8e8', 'a3a1a6': 'f7e0b5', '848286': 'd1a148', '3f3e40': '72541d'}),
        'cute-cat-nacht': ('Cute Cat (night, fast + spread)', {'fff6ff': '7e41ba', 'eed5ff': '58238c', 'd5b4ff': '47117e', 'c59cf6': '401a66', 'ac7bee': '2b0b47', '944ad5': '1a0a3a',
                                         'ffacff': 'fa6bed', 'e66ae6': 'f821e3', '297b00': 'ff1a1a', '184100': 'c80000', '390820': '08060c', 'c4c9cc': '535353', 'a3a1a6': '3e3e51', '848286': '282834', '3f3e40': '08060c'}),
    }
    for n, (karte, t) in VAR.items():
        speichern(n, [(r, [dunkler(f, t) for f in fr]) for r, fr in reihen], 45, {'creature': karte, 'richtungen': 8})


def hunde():
    FL = ['000000', '555555', '6f6f6f', '373737', '232323']
    f = sheet('creature', 'cute-dog')[0]
    fl0 = nur(f, farbmaske(f, FL))
    koerper = f.copy()
    koerper[fl0[..., 3] > 0] = 0
    # Rumpfstück, das im Original der Flügel verdeckt (wie im Idle-Skript der Karte: Rückenlinie, Bauchlinie, Bauchschatten im Schachbrett)
    for x in range(13, 18):
        koerper[14, x] = koerper[20, x] = (*rgb('413100'), 255)
        for y in range(15, 20):
            koerper[y, x] = (*rgb('aca47b' if y >= 18 and (x + y) % 2 == 0 else 'cdc594'), 255)
    for y in range(15, 20):
        for x in range(11, 14):
            if koerper[y, x, 3] == 0:
                koerper[y, x] = (*rgb('cdc594'), 255)
    W, H = 80, 70
    an = {k: [] for k in ('w', 's', 'n', 'sw', 'nw')}

    def glatt(a):                                       # gedrehte Zwischenphase: Krümel weg, 1-px-Kontur wieder schließen
        return umranden(putzen(a, 3, False), '000000')
    # Seitenansicht: Flügelschlag = Drehung um die Schulter (9, 5), nach hinten oben
    WINKEL = (0, -22, -45, -68, -90, -68, -45, -22)
    seit = [drehe(fl0, g, (9.5, 5.5), 60) if g in (0, -90) else glatt(drehe(fl0, g, (9.5, 5.5), 60)) for g in WINKEL]
    # von vorn/hinten: derselbe Flügel gespiegelt als linker, rechts sein Spiegelbild
    li = spiegel(fl0)
    gx, gy = li.shape[1] - 1 - 9, 6
    quer = [glatt(drehe(li, g, (gx, gy), 60)) for g in (20, 42, 66, 84, 92, 74, 48, 26)]
    K = {v: raster(HUND_K[v], HUND) for v in HUND_K}
    # (Ansicht, linke Schulter, rechte Schulter, Flügel vor dem Körper?) im Raster der Ansicht
    LAGE = (('s', (2, 11), (9, 11), ''), ('n', (2, 10), (9, 10), ''), ('sw', (7, 10), (12, 9), ''), ('nw', (5, 10), (11, 9), ''))
    for p in range(8):
        hub = HUB8[p]
        o = leer(H, W)
        leg(o, koerper, 25, 21 + hub)
        r = -WINKEL[p] / 90                             # gehoben wandert der Ansatz vom Nacken auf die Schulter, sonst stünde der Flügel über dem Kopf
        leg(o, seit[p], 25 + 9 - 30 + int(round(5 * r)), 21 + 5 - 30 + int(round(7 * r)) + hub)
        an['w'].append(o)
        for v, (lx, ly), (rx, ry), vorn in LAGE:
            k = K[v]
            o = leer(H, W)
            x0, y0 = W // 2 - k.shape[1] // 2, H // 2 - k.shape[0] // 2 + hub
            if 'l' not in vorn:
                leg(o, quer[p], x0 + lx - 30, y0 + ly - 30)
            if 'r' not in vorn:
                leg(o, spiegel(quer[p]), x0 + rx - 29, y0 + ry - 30)
            leg(o, k, x0, y0)
            if 'l' in vorn:
                leg(o, quer[p], x0 + lx - 30, y0 + ly - 30)
            if 'r' in vorn:
                leg(o, spiegel(quer[p]), x0 + rx - 29, y0 + ry - 30)
            if v == 'n':                                # der Ringelschwanz sitzt hinten am Rumpf, also vor den Flügeln
                s = leer(*k.shape[:2])
                s[8:14, 3:9] = k[8:14, 3:9]
                leg(o, s, x0, y0)
            an[v].append(o)
    richtungen('cute-dog-flug', an, 60, {'creature': 'Cute Dog'})


# ── Cute Bird, Cute Phoenix ───────────────────────────────────────────
# Vogel: von vorn das Idle-Sheet (Schnabel unten), von hinten die drei Original-Schlagphasen aus dem Kartenbild „Cute Bird“ (Flügel oben
# 16×10 – im Original ein grauer Vogel, hier in den Farben der weißen –, weit 20×10, unten 16×11). Zur Seite: die Vorderansicht um 90°
# gedreht (verlustfrei; der Vogel ist von oben gezeichnet). Diagonalen: Vorder- bzw. Rückenansicht um 45° gedreht, Kante geputzt.
VOGEL_GRAU = {'242424': '55558b', '4f4f4f': 'a5a5cf', '656565': 'ccccff', '7e7e7e': 'f6ffff'}
VOGEL_GOLD = {'55558b': 'c68206', 'a5a5cf': 'fbe181', 'ccccff': 'fff8e8', 'f6ffff': 'ffffff', 'ff76ff': 'fe6794'}


def mittig(a, W, H, dx=0, dy=0):
    o = leer(H, W)
    leg(o, a, (W - a.shape[1]) // 2 + dx, (H - a.shape[0]) // 2 + dy)
    return o


def umranden(a, farbe, fest=()):
    """Nach einer 45°-Drehung die 1-px-Kontur wieder schließen: jeder Randpixel (grenzt an Leere) bekommt die Umrissfarbe."""
    o = a.copy()
    m = a[..., 3] > 0
    p = np.pad(m, 1)
    rand = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]) & ~farbmaske(a, list(fest))
    o[rand] = (*rgb(farbe), 255)
    return o


def voegel():
    idle = sheet('creature', 'cute-bird')
    W, H = 36, 36
    vorn = [idle[k][:, 4:28] for k in (0, 2, 3, 4, 6, 9, 10, 11)]   # ein Schlag = 12 Bilder; Körpermitte bei (15, 9)
    oben, weit, unten = dunkler(quelle('cute-bird_16x10'), VOGEL_GRAU), quelle('cute-bird_20x10'), quelle('cute-bird_16x11')
    an = {}
    an['s'] = [mittig(f, W, H) for f in vorn]
    an['w'] = [mittig(np.rot90(f, -1).copy(), W, H) for f in vorn]          # Schnabel nach links
    an['sw'] = [umranden(putzen(drehe(f, 45, (12, 8.5), W), 2, False), '55558b', ['ff76ff', '000000']) for f in vorn]         # Schnabel nach unten links
    hinten = ((oben, 0), (oben, 0), (weit, 0), (unten, 0), (unten, 1), (unten, 0), (weit, 0), (weit, -1))
    an['n'] = [mittig(f, W, H, 0, dy) for f, dy in hinten]
    # schräg nach oben: derselbe Dreiphasen-Schlag, um 45° gerichtet (Kopf oben links)
    an['nw'] = [umranden(putzen(drehe(mittig(f, 24, 16, 0, dy), -45, (12, 8), W), 2, False), '55558b') for f, dy in hinten]
    reihen = richtungen('cute-bird-flug', an, 50, {'creature': 'Cute Bird'})
    # Monamis Helfer: dieselben Vögel in Weiß-Gold, damit man sie von den feindlichen unterscheidet
    speichern('cute-bird-helfer', [(r, [dunkler(f, VOGEL_GOLD) for f in fr]) for r, fr in reihen], 50,
              {'creature': 'Cute Bird (Monami\'s helper)', 'richtungen': 8})


def flackern(a, k, x0, staerke=1.3, n=8):
    """Flammenschweif nach rechts: jede Zeile wird ab Spalte x0 um ganze Pixel länger oder kürzer (Phase k von n), nichts wird gemischt."""
    h, w = a.shape[:2]
    o = leer(h, w + 4)
    o[:, :w] = a
    for y in range(h):
        d = int(round(staerke * math.sin(2 * math.pi * (k / n + y * .37))))
        if d == 0 or not a[y, x0:, 3].any():
            continue
        z = np.zeros((w + 4, 4), np.uint8)
        z[:x0] = a[y, :x0]
        if d > 0:
            z[x0:x0 + d] = a[y, x0]
            z[x0 + d:w + d] = a[y, x0:]
        else:
            z[x0:w + d] = a[y, x0 - d:]
        o[y] = z
    return o


def putzen(a, klein=3, zacken=True):
    """Nach einer 45°-Drehung: lose Krümel (Inseln unter `klein` Pixeln) entfernen, Ein-Pixel-Löcher mit der häufigsten Nachbarfarbe
    schließen und Ein-Pixel-Zacken an der Kante abnehmen. Es entstehen keine neuen Farben."""
    o = a.copy()
    h, w = o.shape[:2]
    m = o[..., 3] > 0
    gesehen = np.zeros_like(m)
    for y0 in range(h):
        for x0 in range(w):
            if not m[y0, x0] or gesehen[y0, x0]:
                continue
            insel, stapel = [], [(y0, x0)]
            gesehen[y0, x0] = True
            while stapel:
                y, x = stapel.pop()
                insel.append((y, x))
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        yy, xx = y + dy, x + dx
                        if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not gesehen[yy, xx]:
                            gesehen[yy, xx] = True
                            stapel.append((yy, xx))
            if len(insel) < klein:
                for y, x in insel:
                    o[y, x] = 0
    for _ in range(2):
        m = o[..., 3] > 0
        p = np.pad(m, 1)
        n4 = p[:-2, 1:-1].astype(int) + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]
        for y, x in zip(*np.nonzero(~m & (n4 == 4))):  # Loch
            nb = [tuple(o[y + dy, x + dx]) for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1))]
            o[y, x] = max(set(nb), key=nb.count)
        if zacken:
            o[m & (n4 <= 1)] = 0                       # Zacke
    return o


def phoenix():
    """In allen Richtungen dieselbe Figur in derselben Größe: das Idle-Sheet (Kopf unten = fliegt zum Betrachter, die Flammen wehen
    hinterher). r0/r4/r6 sind verlustfreie 90°-/180°-Drehungen, die Diagonalen 45°-Drehungen mit geputzter Kante; der kleine Kopf wird
    dort aus dem Original neu gesetzt (gleiche Pixel, um 45° gezeichnet)."""
    idle = sheet('creature', 'cute-phoenix')
    W = H = 72
    um = (22, 36)                                      # Körpermitte über dem Kopf
    KOPF = raster('''
.FCBC
ECBCB
EBCCF
EEBE.
.EE..''', {'B': 'f47b22', 'C': 'f6e70e', 'E': '9f2320', 'F': 'ff8bff'})   # Spitze unten links
    an = {'s': [], 'n': [], 'w': [], 'sw': [], 'nw': []}
    for k in range(8):
        f = idle[(k * 9) // 2]
        o = leer(H, W)
        leg(o, f, W // 2 - um[0], H // 2 - um[1])
        an['s'].append(o)
        an['w'].append(np.rot90(o, -1).copy())         # Kopf links
        an['n'].append(np.rot90(o, 2).copy())
        d = putzen(drehe(f, 45, um, W))
        # Kopf: die Drehung zerreißt seine sechs Umrisspixel; dort, wo sie gelandet sind, sitzt der neu gesetzte Kopf
        alt = farbmaske(d, ['9f2320', 'ff8bff'])
        ys, xs = np.nonzero(alt)
        d[alt] = (*rgb('f6e70e'), 255)
        ky, kx = int(round(ys.mean())) - 1, int(round(xs.mean())) - 3
        d[ky:ky + 5, kx:kx + 5][KOPF[..., 3] > 0] = KOPF[KOPF[..., 3] > 0]
        an['sw'].append(d)
        an['nw'].append(np.rot90(d, -1).copy())        # 135°: Kopf oben links
    richtungen('cute-phoenix-flug', an, 70, {'creature': 'Cute Phoenix'})


def monia():
    """Monia rammt kopfvoran: die Originalpose aus MotiveCoolhalla (Ebene 105, 45×31: Monia waagerecht nach links, Kopf voran, die Fäuste
    brennen nach hinten). Das Original ist weichgezeichnet (Bewegungsunschärfe); hier ist es hart gemacht: Alpha an der Schwelle 0/255,
    jede Farbe auf die nächste Farbe ihres Idle-Sheets. Die Flammen flackern zeilenweise. Richtungen: 90°-Schritte verlustfrei, 45° gedreht."""
    pal = {}
    for f in sheet('hero', 'cool-rescuer-monia'):
        for c in f[f[..., 3] > 0].reshape(-1, 4):
            pal[tuple(int(v) for v in c[:3])] = pal.get(tuple(int(v) for v in c[:3]), 0) + 1
    pal = np.array([k for k, v in pal.items() if v > 20])
    a = quelle('monia_ramme_L127')
    hart = a.copy()
    d = ((a[..., None, :3].astype(int) - pal[None, None]) ** 2).sum(-1)
    hart[..., :3] = pal[d.argmin(-1)]
    hart[..., 3] = 255
    hart[a[..., 3] < 110] = 0
    r, g, bl = (hart[..., i].astype(int) for i in range(3))
    feuer = (hart[..., 3] > 0) & (r > 180) & (r > bl + 50) & ((np.arange(31)[:, None] < 11) | (np.arange(31)[:, None] > 18)) & (np.arange(45)[None] > 13)
    flamme, koerper = nur(hart, feuer), nur(hart, ~feuer)
    W = H = 66
    an = {'w': [], 'sw': [], 'nw': [], 's': [], 'n': []}
    for k in range(8):
        o = leer(31, 49)
        leg(o, flackern(flamme, k, 17, 1.6), 0, 0)
        leg(o, koerper, 0, 0)
        if k in (2, 3, 6):                              # Flammenkern springt: hellste Farbe ↔ Gelb
            o = dunkler(o, {'f7f5b8': 'f6e70e'} if k != 3 else {'f6e70e': 'f7f5b8'})
        um = (15, 15.5)                                 # Körpermitte (Schultern)
        an['w'].append(drehe(o, 0, um, W))
        an['s'].append(np.rot90(an['w'][-1], 1).copy())   # Kopf nach unten
        an['n'].append(np.rot90(an['w'][-1], -1).copy())
        an['sw'].append(drehe(o, -45, um, W))
        an['nw'].append(drehe(o, 45, um, W))
    richtungen('monia-ramme', an, 60, {'hero': 'Cool Rescuer Monia'})


# ── Molinda von hinten ────────────────────────────────────────────────
# Die Figur ist ihr Idle-Körper von vorn (views/cute-angel-molinda/front_spread/body: Umriss, Haarsträhne, Haarumriss, Arme, Hände, Kleid,
# Beine, Socken, Schuhe Pixel für Pixel), gespiegelt und von hinten gesehen: Gesicht, Hals und Ausschnitt sind durch Hinterkopfhaar
# ersetzt (ihre vier Haarfarben, zweiter Glanzbogen und Strähnen bis zur Taille wie in der originalen Rückenansicht L321), das Kuss-Herz
# fehlt. Flügel: der Schlag der überarbeiteten Idle (animations/cute-angel-molinda/idle.png), Pixel für Pixel, ohne die gefalteten Phasen.
# Sie sitzen am Rücken, also VOR Haar und Kleid und hinter dem Kopf; die Wurzeln liegen 2 px neben der Mitte.
MOL = {'A': '303030', 'B': '525252', 'C': '1b1b1b', 'D': '060501', 'E': '000000', 'F': '292929', 'G': 'f6bd98', 'I': 'f6cbaf',
       'O': '301800', 'P': '404040', 'Q': 'b4f6ff', 'R': '8bd5ff', 'S': 'f6ffff', 'T': '2994f6', 'U': '3686c9', 'V': '311800',
       'W': '9966ff', 'X': '4aacff'}
MOL_RUECKEN = '''
..............AB............
.............C..............
...........DDCEED...........
..........DEEDCEED..........
.........CACEDDEDAD.........
.......FDABBAEEECBADF.......
........DCABBAADAACD........
........DECCABBDCCED........
........BDDDCCCCADED........
........ABDDDCAABCDD........
........CAABDCABBADD........
........DCCDDECAACDD........
........DDDDCEDCCEDD........
........CDDECEDDCEDD........
........EPFCDECDCFPE........
.......EPFCDECDDECFPE.......
.......EFCCEDCEDECCFE.......
...F..E.CCDRDECDRDCC.E..F...
....FETR.EUSQDCQSUE.RTEF....
.....VIGEWXUUQQUUXWEGIV.....
.....VVV..XRQRRQRX..VVV.....
..........OXROORXO..........
.........FOGXOOXGOF.........
.........FOGIOOIGOF.........
..........EQSEESQE..........
..........EFBEEBFE..........
...........EE..EE...........'''
MOL_FLUEGEL = ['f6ffff', 'ccccff', '9999ff', '9966ff']


def molinda_fluegel(f):
    """Flügel eines Idle-Frames (54×40) ohne Körper und Herzchen; dazu der Schwebe-Versatz des Körpers."""
    a = f[..., 3] > 0
    oben = int(np.nonzero(a[:, 25:29].any(axis=1))[0].min())      # Haarspitze: Zeile 7 ohne Versatz
    bob = oben - 7
    m = np.zeros(a.shape, bool)
    yy, xx = np.mgrid[0:f.shape[0], 0:f.shape[1]]
    grenze = 25 + bob
    aussen = np.where(yy < grenze, (xx < 21) | (xx > 32), (xx < 18) | (xx > 35))
    hell = farbmaske(f, MOL_FLUEGEL)
    rand = farbmaske(f, ['292929'])
    m = aussen & (hell | rand) & (yy < 30 + bob)
    # Randpixel zählen nur, wenn sie an Flügelfläche grenzen (sonst sind es Hand oder Schuh)
    nah = np.zeros_like(hell)
    h2 = hell & aussen
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            nah |= np.roll(np.roll(h2, dy, 0), dx, 1)
    m &= hell | nah
    o = np.roll(nur(f, m), -bob, axis=0)
    o[:, 27:] = o[:, 26::-1]                         # rechter Flügel = Spiegelbild des linken (vor dem rechten schwebt im Original das Herz)
    return o, bob


def molinda_paar(fl, rein=4, mitte=27, frei=2):
    """Beide Flügel um `rein` Pixel zur Mitte rücken. Zeilen, die in der Vorderansicht am Kopf oder Rumpf enden, laufen bis `frei` Pixel
    neben die Mitte und schließen dort mit einem Umrisspixel (Flügelwurzel am Rücken)."""
    h, w = fl.shape[:2]
    o = leer(h, w)
    rand = (*rgb('292929'), 255)
    for y in range(h):
        xs = np.nonzero(fl[y, :mitte, 3])[0]
        if len(xs):
            o[y, xs + rein] = fl[y, xs]
            if xs.max() >= (20 if y < 25 else 17):
                e = mitte - frei - 1
                o[y, xs.max() + rein:e] = fl[y, xs.max()]
                o[y, e] = rand
    o[:, mitte:] = o[:, mitte - 1::-1]
    # Wurzel oben und unten schließen
    a = o[..., 3] > 0
    for x in (mitte - frei - 1, mitte - frei - 2, mitte + frei, mitte + frei + 1):
        ys = np.nonzero(a[:, x])[0]
        if len(ys):
            o[ys.min(), x] = rand
            o[ys.max(), x] = rand
    return o


def scheren(a, f, mitte):
    """Spalten senkrecht um round((x - mitte) * f) verschieben: Schräglage der Flügel, jeder Pixel bleibt erhalten."""
    h, w = a.shape[:2]
    o = leer(h + 8, w)
    for x in range(w):
        d = int(round((x - mitte) * f))
        ys = np.nonzero(a[:, x, 3])[0]
        o[ys + 4 + d, x] = a[ys, x]
    return o[4:-4]


def neigen(a, f, mitte):
    """Zeilen waagerecht um round((y - mitte) * f) verschieben: die Figur lehnt sich in die Flugrichtung, jeder Pixel bleibt erhalten."""
    h, w = a.shape[:2]
    o = leer(h, w + 16)
    for y in range(h):
        d = int(round((y - mitte) * f))
        xs = np.nonzero(a[y, :, 3])[0]
        o[y, xs + 8 + d] = a[y, xs]
    return o[:, 8:-8]


def schraeg(a, lehnen, kippen, mx, my):
    """Diagonale Flugrichtung aus einer geraden Ansicht: lehnen (Zeilen) und in die Kurve legen (Spalten)."""
    return scheren(neigen(a, lehnen, my), kippen, mx)


def molinda():
    idle = quelle('molinda_idle75')
    # Schlag ohne Zusammenklappen: waagerecht (2) → hoch (6) → weit (9) → halb unten (11, 12) → zurück
    FOLGE = (2, 3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 11)
    HUB = (1, 0, 0, 0, 0, 0, -1, -1, -1, -1, 0, 1)      # der Abschlag hebt den Körper
    paare = [molinda_paar(molinda_fluegel(idle[:, k * 54:(k + 1) * 54])[0]) for k in FOLGE]
    k0 = spiegel(raster(MOL_RUECKEN, MOL))             # 28×27, Mitte bei x = 13,5
    kopf, mitte_, beine = k0.copy(), k0.copy(), k0.copy()
    kopf[14:] = 0                                      # Kopf mit Haar bis zum Nacken: liegt VOR den Flügeln
    mitte_[:14] = 0                                    # langes Haar, Arme, Kleid: hinter den Flügeln, schwingt 1 Bild nach
    mitte_[21:] = 0
    beine[:21] = 0                                     # Beine: 2 Bilder nach
    n = len(FOLGE)
    W, H = 64, 52
    reihen = []
    for name, neig in (('flug', 0), ('links', -1), ('rechts', 1)):
        fr = []
        for k in range(n):
            o = leer(H, W)
            hk, hr, hb = HUB[k], HUB[(k - 1) % n], HUB[(k - 2) % n]
            x0, y0 = W // 2 - 14, H // 2 - 14           # Körper (28×27) mittig
            leg(o, beine, x0, y0 + hb - 1)             # jedes Teil auch eine Zeile höher: beim Nachschwingen geht keine Lücke auf
            leg(o, beine, x0, y0 + hb)
            leg(o, mitte_, x0, y0 + hr - 1)
            leg(o, mitte_, x0, y0 + hr)
            leg(o, paare[k], x0 - 13, y0 - 3 - 4 + hk)
            leg(o, kopf, x0, y0 + hk)
            if neig:                                    # seitlich: ganze Figur lehnt sich (Zeilen) und legt sich in die Kurve (Spalten)
                o = schraeg(o, .09 * neig, .07 * neig, W // 2, H // 2)
            fr.append(o)
        reihen.append((name, fr))
    speichern('molinda-flug', reihen, 50, {'hero': 'Cute Angel Molinda', 'ansicht': 'hinten'})


# ── Monami von hinten ─────────────────────────────────────────────────
MONAMI_FL = ['9966ff', 'ccccff', '462e74', 'f6ffff', '000000', '7a7a7a', '383838', '9e9e9e']


def monami():
    """Cute Ditz Monami von hinten: Flügelschlag aus dem Idle-Sheet (16 Bilder, gespiegelt: von hinten liegt der helle Flügel rechts), ohne
    Fragezeichen. Der Körper ist die Original-Rückenansicht aus „The Final Trial“ (22×24) ohne ihre angelegten Flügel; wo der Körper der
    Vorderansicht die Flügel verdeckte, laufen ihre Zeilen bis zur Mitte durch (liegt hinter dem Rücken)."""
    idle = sheet('hero', 'cute-ditz-monami')[:16]
    q = quelle('monami_ruecken_L221')
    k = q.copy()
    grau = farbmaske(q, ['2c2a2c', '3c3e3c', '5c6664', '7c7a7c', 'd4d6d4', '8c8e8c', 'f4fefc', '5c5a5c', '9c9a94'])
    haar = farbmaske(q, ['d47e45', '8a4825', '76361b', '7f3e14', '2f1700'])
    nah = np.zeros_like(haar)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        nah |= np.roll(np.roll(haar, dy, 0), dx, 1)
    rand = farbmaske(q, ['2c2a2c']) & nah              # gemeinsamer Umriss von Haar und Flügel: bleibt als Haarumriss
    k[grau & ~rand] = 0
    k[rand] = (*rgb('2f1700'), 255)
    k = k[:, 6:16]
    fr = []
    for f in idle:
        hell = farbmaske(f, ['2f1700'])
        ys, xs = np.nonzero(hell)
        oben = int(ys.min())                           # Scheitel: Zeile 39 im ersten Bild
        fluegel = farbmaske(f, MONAMI_FL)
        frage = farbmaske(f, ['93324f', 'f75981', 'fc98ae'])
        leib = (f[..., 3] > 0) & ~fluegel & ~frage
        fl = nur(f, fluegel)
        for y in range(f.shape[0]):                    # Körper der Vorderansicht zeilenweise herausnehmen, die Flügel bis zur Mitte fortsetzen
            xs = np.nonzero(leib[y, 34:60])[0] + 34
            if not len(xs):
                continue
            x0, x1 = int(xs.min()), int(xs.max())
            m = (x0 + x1 + 1) // 2
            fl[y, x0:x1 + 1] = 0
            if fl[y, x0 - 1, 3]:
                fl[y, x0:m] = fl[y, x0 - 1]
            if fl[y, x1 + 1, 3]:
                fl[y, m:x1 + 1] = fl[y, x1 + 1]
        xs = np.nonzero(leib[oben + 4, 34:60])[0] + 34
        c = (int(xs.min()) + int(xs.max()) + 1) // 2   # Körpermitte am Hinterkopf
        if len(fr) == 0:
            print('  Monami: Körper vorn', xs.min(), xs.max())
        eng = leer(*fl.shape[:2])                      # der Rücken ist schmaler als die Vorderansicht: beide Flügel 2 px zur Mitte
        eng[:, 2:c] = fl[:, :c - 2]
        eng[:, c:-2] = fl[:, c + 2:]
        o = leer(110, 100)                             # Körpermitte (Rücken) in die Bildmitte
        leg(o, spiegel(eng), 50 - (92 - c), 55 - (oben + 11))
        leg(o, k, 50 - 5, 55 - 11)
        fr.append(o)
    speichern('monami-helfer', [('flug', fr)], 70, {'hero': 'Cute Ditz Monami', 'ansicht': 'hinten'})


# ── MOE Bomb ──────────────────────────────────────────────────────────
def bombe():
    """Das Original aus MotiveMoe (Ebene „MOE Bomb“): Herz mit M, Lunte und Funke, unverändert. Nur der Funke an der Lunte flackert:
    vier Stellungen aus seinen zwei Originalfarben (Bild 0 = Original)."""
    a = quelle('moe-bomb_L376')[3:20, 0:16].copy()
    gelb, hell = (*rgb('ffff00'), 255), (*rgb('ffffcb'), 255)
    ohne = a.copy()
    ohne[farbmaske(a, ['ffff00', 'ffffcb'])] = 0
    FUNKEN = [None,
              {(1, 1): gelb, (2, 2): hell, (2, 3): hell, (1, 3): gelb, (3, 3): gelb, (0, 2): gelb},
              {(2, 2): hell, (2, 3): hell, (1, 3): gelb},
              {(2, 0): gelb, (2, 2): hell, (1, 2): hell, (2, 3): hell, (0, 1): gelb, (0, 4): gelb, (3, 4): gelb, (1, 3): gelb}]
    fr = []
    for k in (0, 1, 2, 1, 0, 3):
        if FUNKEN[k] is None:
            fr.append(a)
            continue
        o = ohne.copy()
        for (x, y), c in FUNKEN[k].items():
            if o[y, x, 3] == 0:
                o[y, x] = c
        fr.append(o)
    speichern('moe-bomb', [('ruht', fr)], 90, {'artifact': 'MOE Bomb'})


if __name__ == '__main__':
    ALLE = [katzen, hunde, hasen, voegel, phoenix, monia, molinda, monami, bombe]
    for f in ALLE:
        if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]:
            f()
