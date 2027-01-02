# -*- coding: utf-8 -*-
"""Idle-Animation für den Skin „Casting Medea“ (Medea aus dem Fate-Universum) von Medea, the Swamp Witch.

Sprite vom Spielgestalter, Ebenen src/casting-medea-{body,arm,staff}.png auf der Leinwand der Basis-Medea (96x73);
die beiden Schlangen sind die der Basis (medea.py, gleiche Stelle). Frame 0 = Sprite (plus Nebel dahinter).
* sie atmet auf der Stelle: Oberkörper und Hand heben sich um 1 px, Füße und Stab bleiben stehen
* Ärmel und Umhang wehen zeilenweise als Welle nach unten, links und rechts für sich. Jede Zeile fährt als Ganzes;
  Lücken werden innen mit Stoff gefüllt, Konturen und Goldborte werden nie gestreckt
* der Kristall im Ringstab pulsiert, ein Glanz läuft um den Ring, Magiefunken steigen auf, Gold blitzt
* violetter Zaubernebel quillt hinter ihr auf (Alpha unter 160: zählt im Spiel nicht zur Figur)
Aufruf (aus scripts/hero-animations):  python3 casting_medea.py final 80
"""
import json
import math
import sys
import numpy as np
from PIL import Image
from anim_common import rgb, save_outputs, sparkle_pixels
import medea

N, W, H, PAD = medea.N, medea.W, medea.H, medea.PAD
SLUG = 'casting-medea'
TAU = 2 * math.pi
FX, FY = 13, 18 + PAD                                       # Lage der Figurkoordinaten in der Leinwand
BODY, ARM, STAFF = (medea.padded(np.array(Image.open(f'src/{SLUG}-{p}.png').convert('RGBA')).astype(int)) for p in ('body', 'arm', 'staff'))
SNAKES = [s for s in medea.SNAKE_LIST if s.head_x != 42]     # ohne die Schlange aus der Robe

CLOTH, GOLD_D, INK = rgb('522070'), rgb('7a5212'), rgb('0f1009')
SLEEVE, CLOAK_TOP, HEM = 20, 32, 37                          # Zeilen der Figur
CENTER = 37.5


def swing(i, cycles, lag, ph):
    """Welle, in Frame 0 genau 0."""
    return math.sin(TAU * cycles * i / N - lag + ph) - math.sin(ph - lag)


def row_shift(side, y, i):
    """Wie weit Zeile y nach außen weht (-1 … 2)."""
    amp = 0.45 + 0.9 * (y - SLEEVE) / (HEM - SLEEVE)
    return max(-1, min(2, int(round(amp * swing(i, 3, 0.3 * (y - SLEEVE), 0.3 if side < 0 else 2.2)))))


def seam(row, y):
    """Nahtstelle (Abstand von der Außenkante) und Füllfarbe einer Halbzeile, die außen beginnt: dort wird Stoff
    eingefügt oder weggelassen."""
    cols = [tuple(int(v) for v in p) for p in row]
    if y >= CLOAK_TOP:
        g = next(k for k, c in enumerate(cols) if c[:3] == GOLD_D[:3])
        return g + 1, INK, cols[g + 1][:3] in (INK[:3], (0x19, 0x1a, 0x13))
    k = next((k for k in range(3, 7) if cols[k] == CLOTH), 4)
    return k, cols[k], True


def body_frame(i):
    out = BODY.copy()
    for y in range(SLEEVE, HEM + 1):
        for side in (-1, 1):
            xs = range(25, 38) if side < 0 else range(50, 37, -1)
            half = [BODY[y + FY, x + FX] for x in xs]
            first = next(k for k, p in enumerate(half) if p[3])
            o = row_shift(side, y, i)
            k, fill, can = seam(half[first:], y)
            k += first
            if o < 0 and (not can or (side > 0 and 24 <= y <= 30)):      # rechts hängt der Arm am Ärmel: keine Lücke
                o = 0
            if o > 0:                                        # nach außen: außen o Pixel weiter, innen o Pixel Stoff
                new = half[:first] + half[first:k] + [np.array((*fill[:3], half[first][3]))] * o + half[k:]
                start = -o
            elif o < 0:                                      # nach innen: ein Stoffpixel entfällt
                new = [np.zeros(4, int)] + half[:k] + half[k + 1:]
                start = 0
            else:
                continue
            for x in xs:
                out[y + FY, x + FX] = 0
            x0 = 25 if side < 0 else 50
            for j, p in enumerate(new):
                x = x0 - side * (start + j)
                if p[3]:
                    out[y + FY, x + FX] = p
    return out


def breath(i):
    return 1 if 5 <= i % 24 < 17 else 0


def lift(a, i, knee=34):
    """Alles über der Hüfte 1 px höher; die Zeile an der Hüfte verdoppelt sich, die Füße bleiben."""
    if not breath(i):
        return a
    out = a.copy()
    k = knee + FY
    out[:k] = a[1:k + 1]
    return out


LADDERS = [[rgb(c) for c in s.split()] for s in ('23241b 2b2d21 494e48', '3d3356 505183 8d92c5')]


def shimmer(a, i):
    """Schräges Lichtband über Kapuze, Umhang und Haar (in Frame 0 außerhalb der Figur)."""
    pos = -6 + i * 1.5
    out = a.copy()
    for y, x in zip(*np.nonzero(a[:, :, 3] == 255)):
        if abs((x - FX - 26) + 0.7 * (y - FY - 8) - pos) < 1.5:
            c = tuple(int(v) for v in a[y, x])
            for lad in LADDERS:
                if c in lad:
                    out[y, x] = lad[min(2, lad.index(c) + 1)]
    return out


# ---------------------------------------------------------------- Nebel
MIST = [(0.34, (70, 20, 96, 60)), (0.62, (102, 36, 134, 92)), (0.98, (142, 62, 176, 122)), (1.40, (186, 108, 214, 140))]
_rng = np.random.default_rng(7)
PUFFS = []
for k in range(56):
    s = -1 if k % 2 else 1
    PUFFS.append(dict(x=_rng.uniform(0, 21) * s, y=_rng.uniform(-3, 1), vx=s * _rng.uniform(0.10, 0.42), vy=_rng.uniform(0.45, 1.0),
                      r=_rng.uniform(4.2, 7.4), start=int(k * N / 56), life=int(_rng.integers(34, 47)), ph=_rng.uniform(0, 6.28)))
_n = _rng.random((N, 64))                                    # kachelbares Rauschen: zieht mit 1 px/Frame nach oben
for _ in range(3):
    _n = (np.roll(_n, 1, 0) + 2 * _n + np.roll(_n, -1, 0)) / 4
    _n = (np.roll(_n, 2, 1) + np.roll(_n, 1, 1) + 2 * _n + np.roll(_n, -1, 1) + np.roll(_n, -2, 1)) / 6
NOISE = (_n - _n.min()) / (_n.max() - _n.min())
_gy, _gx = np.mgrid[0:H, 0:W]


def mist(i):
    d = np.zeros((H, W))
    for p in PUFFS:
        t = (i - p['start']) % N
        if t >= p['life']:
            continue
        f = t / p['life']
        x = FX + CENTER + 0.5 + p['x'] + p['vx'] * t + 1.8 * math.sin(0.16 * t + p['ph'])
        y = FY + 38 + p['y'] - p['vy'] * t
        r = p['r'] * (0.55 + 0.45 * min(1, 3 * f)) * (1 - 0.35 * f)
        e = min(1.0, 5 * f) * min(1.0, 2.2 * (1 - f))
        d += e * np.clip(1 - ((_gx - x) ** 2 + ((_gy - y) * 1.25) ** 2) / r ** 2, 0, None)
    wob = (_gx + np.rint(2.2 * np.sin(0.22 * _gy + TAU * 2 * i / N))).astype(int) % 64      # Schwaden statt Kugeln
    d *= 0.25 + 1.35 * NOISE[(_gy + i) % N, wob]
    out = np.zeros((H, W, 4), int)
    for th, c in MIST:
        out[d > th] = c
    return out


def over(dst, src):
    im = Image.fromarray(dst.astype(np.uint8))
    im.alpha_composite(Image.fromarray(src.astype(np.uint8)))
    return np.array(im).astype(int)


# ---------------------------------------------------------------- Stab und Funken
CX, CY = 51 + FX, 7 + FY
RING = [(50, 3), (51, 3), (52, 3), (53, 3), (54, 4), (55, 5), (55, 6), (55, 7), (55, 8), (55, 9), (54, 10), (53, 11), (52, 11),
        (50, 11), (49, 11), (48, 10), (47, 9), (47, 8), (47, 7), (47, 6), (47, 5), (48, 4), (49, 3)]
GOLD = [(38, 12, 9), (38, 27, 25), (39, 17, 41)]


def frame(i):
    out = mist(i)
    out = over(out, STAFF)
    out = over(out, lift(shimmer(body_frame(i), i), i))
    out = over(out, lift(ARM, i))
    lv = 0.5 - 0.5 * math.cos(TAU * i / 16)
    if lv > 0.35:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            out[CY + dy, CX + dx] = rgb('e6fffb')
    if lv > 0.7:
        for dx, dy in ((2, 0), (-2, 0), (0, 2), (0, -2), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            out[CY + dy, CX + dx] = rgb('8ff0e4')
    if 0 < i < len(RING) + 2:                                # Glanz läuft einmal um den Ring
        for k, c in ((i - 1, 'e6fffb'), (i - 2, 'c4d2de')):
            if 0 <= k < len(RING):
                out[RING[k][1] + FY, RING[k][0] + FX] = rgb(c)
    for k in range(5):                                       # Magiefunken vom Kristall
        t = (i - 4 - k * 9.6) % N
        if t < 13:
            x = CX + (k % 3 - 1) * 2 + 1.6 * math.sin(0.5 * t + 2.2 * k)
            y = CY - 1 - 0.95 * t
            if y > 1:
                out[int(round(y)), int(round(x))] = rgb(('e6fffb', 'd9a4f2', 'a85cd0')[min(2, int(t) // 4)])
    up = breath(i)
    for (x, y), c in sparkle_pixels(i, N, [(x + FX, y + FY - up, s) for x, y, s in GOLD], rgb('fbe27a'), rgb('fff6cf')).items():
        out[y, x] = c
    sn = np.zeros((H, W, 4), int)
    for s in SNAKES:
        s.draw(sn, i)
    return over(out, sn)


if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else 'v'
    ms = int(sys.argv[2]) if len(sys.argv) > 2 else 80
    frames = [frame(i) for i in range(N)]
    save_outputs(f'casting_medea_idle_{tag}', frames, ms, scale=6, check_edges=True)
    meta = {"hero": "Casting Medea", "sheet": f"{SLUG}.png", "frameWidth": W, "frameHeight": H, "frames": N, "frameMs": ms, "loop": True,
            "layout": "horizontal", "skinOf": "Medea, the Swamp Witch", "padTop": PAD, "faceX": 51, "faceY": FY + 20, "footY": FY + 40}
    with open(f'casting_medea_idle_{tag}.json', 'w', encoding='utf-8') as fh:
        fh.write(json.dumps(meta, ensure_ascii=False, indent=2) + '\n')
    print(meta)
