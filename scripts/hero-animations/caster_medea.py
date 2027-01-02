# -*- coding: utf-8 -*-
"""Idle-Animation für den Skin „Caster Medea“ (Medea aus dem Fate-Universum) von Medea, the Swamp Witch.

Ebenen aus caster_medea_sprite.py: -body, -staff, -hands. Die Figur steht in Frame 0 genau wie im Sprite.
* sie schwebt (0–2 px), Stab und Hände fahren mit, die ausgestreckte Hand hebt sich zusätzlich leicht
* beide Umhangflügel wehen durchgehend als Welle zum Saum hin, jeder für sich; die Innenkante (Goldborte) bleibt
  fest und die äußeren Spalten fahren als Ganzes mit, damit keine Kontur gestreckt wird
* das Kleid schwingt am Saum, über Haar und Umhang läuft ein Schimmer
* der Kristall im Ringstab pulsiert, ab und zu blitzt das Gold auf
* violetter Zaubernebel quillt hinter ihr auf (Alpha unter 160: zählt im Spiel nicht zur Figur),
  über der offenen Hand steigen Magiefunken auf
Aufruf (aus scripts/hero-animations):  python3 caster_medea.py final 90
"""
import json
import math
import sys
import numpy as np
from PIL import Image
from anim_common import rgb, save_outputs, sparkle_pixels
from caster_medea_sprite import OX, OY, BW, BH, PAL

N = 48
SLUG = 'caster-medea'
BODY, STAFF, HANDS = (np.array(Image.open(f'src/{SLUG}-{p}.png').convert('RGBA')).astype(int) for p in ('body', 'staff', 'hands'))
SH, SW = BODY.shape[:2]
PL, PR, PT, PB = 12, 12, 9, 6
H, W = SH + PT + PB, SW + PL + PR
TAU = 2 * math.pi


def swing(i, cycles, lag, ph):
    """Welle, in Frame 0 genau 0."""
    return math.sin(TAU * cycles * i / N - lag + ph) - math.sin(ph - lag)


def hover(i):
    return -int(round(1 - math.cos(TAU * i / 24)))


# ---------------------------------------------------------------- Umhang und Kleid
CAPE_TOP, CAPE_IN, CAPE_OUT = 15, 7, 3          # ab Zeile 15; Spalte 7 = feste Innenkante, bis Spalte 3 fährt alles ganz mit


def cape_shift(side, x, y, i):
    """Verschiebung (dx, dy) des Umhangs; x = Spalte von außen gezählt (0 = Rand)."""
    v = min(1.0, max(0.0, (y - CAPE_TOP) / 12.0))
    t = min(1.0, max(0.0, (CAPE_IN - x) / (CAPE_IN - CAPE_OUT)))
    ph = 0.4 if side < 0 else 2.3
    dx = 1.9 * v * t * swing(i, 2, 0.28 * (y - CAPE_TOP), ph)
    dy = 1.0 * v * t * swing(i, 2, 0.45 * (CAPE_IN - x), ph + 1.1)
    return side * dx, dy


def body_frame(i):
    f = BODY[OY:OY + BH, OX:OX + BW]
    m = 4
    out = np.zeros((BH + 2 * m, BW + 2 * m, 4), int)
    for yy in range(out.shape[0]):
        for xx in range(out.shape[1]):
            x, y = xx - m, yy - m
            left, right = x < CAPE_IN, x > BW - 1 - CAPE_IN
            if left or right:
                side = -1 if left else 1
                dx, dy = cape_shift(side, x if left else BW - 1 - x, y, i)
                sx, sy = int(round(x - dx)), int(round(y - dy))
                sx = min(sx, CAPE_IN - 1) if left else max(sx, BW - CAPE_IN)      # Lücken mit Stoff füllen, nie mit der Goldborte
            else:
                sx, sy = x, y
                if y >= 28 and CAPE_IN < x < BW - 1 - CAPE_IN:          # Kleidsaum
                    sx = x - int(round(0.65 * (y - 27) / 8 * swing(i, 2, 0.15 * (y - 27), 1.2)))
                    if not (CAPE_IN < sx < BW - 1 - CAPE_IN) or (sy < 31 and (f[sy, x] != f[sy, sx]).any()
                                                                and not (10 <= x <= 17)):
                        sx = x
            if 0 <= sx < BW and 0 <= sy < BH:
                out[yy, xx] = f[sy, sx]
    return out, m


LADDERS = [[rgb(PAL[k]) for k in s] for s in ('DGgh', 'bBc')]


def shimmer(a, i):
    """Schräges Lichtband über Umhang und Haar: hebt die Tonstufe um 1 (in Frame 0 außerhalb der Figur)."""
    pos = -10 + (i % N) * 1.6
    out = a.copy()
    for y, x in zip(*np.nonzero(a[:, :, 3])):
        if abs((x - 4) + 0.7 * (y - 4) - pos) < 1.6:
            c = tuple(int(v) for v in a[y, x])
            for lad in LADDERS:
                if c in lad:
                    out[y, x] = lad[min(len(lad) - 1, lad.index(c) + 1)]
    return out


def put(out, a, x0, y0):
    for y, x in zip(*np.nonzero(a[:, :, 3])):
        if 0 <= y + y0 < H and 0 <= x + x0 < W:
            out[y + y0, x + x0] = a[y, x]


# ---------------------------------------------------------------- Nebel
MIST = [(0.34, (70, 20, 96, 60)), (0.62, (102, 36, 134, 92)), (0.98, (142, 62, 176, 122)), (1.40, (186, 108, 214, 140))]
_rng = np.random.default_rng(7)
PUFFS = []
for k in range(52):
    s = -1 if k % 2 else 1
    PUFFS.append(dict(x=_rng.uniform(0, 19) * s, y=_rng.uniform(-3, 2), vx=s * _rng.uniform(0.10, 0.42), vy=_rng.uniform(0.45, 1.0),
                      r=_rng.uniform(4.2, 7.4), start=int(k * N / 52), life=int(_rng.integers(34, 47)), ph=_rng.uniform(0, 6.28)))
_n = _rng.random((N, 64))                                            # kachelbares Rauschen: zieht mit 1 px/Frame nach oben
for _ in range(3):
    _n = (np.roll(_n, 1, 0) + 2 * _n + np.roll(_n, -1, 0)) / 4
    _n = (np.roll(_n, 2, 1) + np.roll(_n, 1, 1) + 2 * _n + np.roll(_n, -1, 1) + np.roll(_n, -2, 1)) / 6
NOISE = (_n - _n.min()) / (_n.max() - _n.min())
_gy, _gx = np.mgrid[0:H, 0:W]
CX, FOOT = PL + OX + BW / 2, PT + OY + BH


def mist(i):
    d = np.zeros((H, W))
    for p in PUFFS:
        t = (i - p['start']) % N
        if t >= p['life']:
            continue
        f = t / p['life']
        x = CX + p['x'] + p['vx'] * t + 1.8 * math.sin(0.16 * t + p['ph'])
        y = FOOT + p['y'] - p['vy'] * t
        r = p['r'] * (0.55 + 0.45 * min(1, 3 * f)) * (1 - 0.35 * f)
        e = min(1.0, 5 * f) * min(1.0, 2.2 * (1 - f))
        q = ((_gx - x) ** 2 + ((_gy - y) * 1.25) ** 2) / r ** 2
        d += e * np.clip(1 - q, 0, None)
    wob = (_gx + np.rint(2.2 * np.sin(0.22 * _gy + TAU * 2 * i / N))).astype(int) % 64      # Schwaden statt Kugeln
    d *= 0.25 + 1.35 * NOISE[(_gy + i) % N, wob]
    edge = np.minimum.reduce([_gx, W - 1 - _gx, _gy, H - 1 - _gy])      # zum Rahmen hin auslaufen
    d *= np.clip((edge - 0.5) / 5.0, 0, 1)
    out = np.zeros((H, W, 4), int)
    for th, c in MIST:
        out[d > th] = c
    return out


def sparks(i):
    """Magiefunken über der offenen Hand."""
    pix = {}
    for k in range(6):
        t = (i - k * 8) % N
        if t >= 15:
            continue
        x = PL + 2 + 1.7 * math.sin(0.55 * t + k * 2.1)
        y = PT + 21 - 0.75 * t
        c = ('e6fffb', 'd9a4f2', 'a85cd0')[min(2, t // 5)]
        pix[(int(round(x)), int(round(y)))] = rgb(c)
    return pix


CRYSTAL = (33, 4)
GOLD = [(OX + 13, OY + 6, 9), (OX + 14, OY + 17, 27), (OX + 1, OY + 29, 40)]


def frame(i):
    out = mist(i)
    dy = hover(i)
    ox, oy = PL, PT + dy
    b, m = body_frame(i)
    put(out, shimmer(b, i), ox + OX - m, oy + OY - m)
    put(out, STAFF, ox, oy)
    lift = -int(round(0.5 - 0.5 * math.cos(TAU * ((i - 4) % N) / 24))) if i >= 4 else 0
    left = HANDS.copy(); left[:, 15:] = 0
    right = HANDS.copy(); right[:, :15] = 0
    put(out, right, ox, oy)
    put(out, left, ox, oy + lift)
    # Kristall: pulsiert in Stufen, strahlt auf dem Höhepunkt
    lv = 0.5 - 0.5 * math.cos(TAU * i / 16)
    cx, cy = CRYSTAL[0] + ox, CRYSTAL[1] + oy
    if lv > 0.35:
        for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            out[cy + ddy, cx + ddx] = rgb('e6fffb')
    if lv > 0.7:
        for ddx, ddy in ((2, 0), (-2, 0), (0, 2), (0, -2), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            out[cy + ddy, cx + ddx] = rgb('8ff0e4')
    spark = sparkle_pixels(i, N, [(x + ox, y + oy, s) for x, y, s in GOLD], rgb('fbe27a'), rgb('fff6cf'))
    for (x, y), c in {**spark, **sparks(i)}.items():
        if 0 < x < W - 1 and 0 < y < H - 1:
            out[y, x] = c
    return out


if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else 'v'
    ms = int(sys.argv[2]) if len(sys.argv) > 2 else 90
    frames = [frame(i) for i in range(N)]
    save_outputs(f'caster_medea_idle_{tag}', frames, ms, scale=6, check_edges=True)
    meta = {"hero": "Caster Medea", "sheet": f"{SLUG}.png", "frameWidth": W, "frameHeight": H, "frames": N, "frameMs": ms, "loop": True,
            "layout": "horizontal", "skinOf": "Medea, the Swamp Witch", "padTop": PT, "padLeft": PL, "padRight": PR, "padBottom": PB,
            "faceX": PL + OX + BW / 2, "faceY": PT + OY + 12, "footY": PT + OY + BH}
    with open(f'caster_medea_idle_{tag}.json', 'w', encoding='utf-8') as fh:
        fh.write(json.dumps(meta, ensure_ascii=False, indent=2) + '\n')
    print(meta)
