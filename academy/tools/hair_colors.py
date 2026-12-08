#!/usr/bin/env python3
"""Haarfarben für Rowan (Spielgestalter 7.12.2026): zu jeder Palettenfarbe ein Haar-Farbverlauf aus sechs Palettenfarben.

Wird von academy/tools/clothes.py in assets/clothes/index.json geschrieben (hairColors); die Laufzeit (academy/src/clothes.js)
färbt damit die Frisur und die Brauen um: Ton i der Haar-Rampe (SOURCE, Rowans Brauntöne dunkel → hell) wird zu ramp[i].
Gewählt wird eine Palettenfarbe (Farbrad in der Garderobe oder eine der PRESETS); sie ist der Mittelton (Ton 3), die übrigen
Töne haben dieselben Helligkeitsabstände wie Rowans Braun, denselben Farbton (Licht leicht verschoben wie bei ihm) und rasten
auf die nächste noch freie, jeweils hellere Palettenfarbe ein. Darum bleibt jede Frisur in jeder Farbe in der Palette.
Aufruf zur Probe:  python3 academy/tools/hair_colors.py <png>   (Blatt aller PRESETS)
"""
import json, math, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PAL = [f['hex'] for f in json.load(open(os.path.join(ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']]
SOURCE = ['#1e120c', '#3a2618', '#5c3e24', '#86603a', '#b08a58', '#e0c085']      # = hair.BROWN; Rowans Locken nutzen Ton 0–4
# Standardfarben der Garderobe: Name → Palettenfarbe (Mittelton); None = Rowans eigenes Braun
PRESETS = [('Natural', None), ('Black', '#323232'), ('Dark brown', '#5a341a'), ('Chestnut', '#6e4421'), ('Auburn', '#8e503a'),
           ('Copper', '#bd440f'), ('Ginger', '#e37435'), ('Blond', '#d1a148'), ('Platinum', '#ccb799'), ('Silver', '#a8a8a8'),
           ('White', '#e6e6e6'), ('Red', '#c80000'), ('Pink', '#fc69c6'), ('Purple', '#7e41ba'), ('Blue', '#4e77ca'),
           ('Teal', '#07aec5'), ('Green', '#3b9159')]

rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def _lin(v):
    v /= 255; return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
def lab(h):
    r, g, b = map(_lin, rgb(h))
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047; y = 0.2126 * r + 0.7152 * g + 0.0722 * b; z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    x, y, z = f(x), f(y), f(z); return (116 * y - 16, 500 * (x - y), 200 * (y - z))
def lch(l): return l[0], math.hypot(l[1], l[2]), math.atan2(l[2], l[1])
PLAB = {h: lab(h) for h in PAL}
SLCH = [lch(lab(h)) for h in SOURCE]

def ramp(base):
    """Palettenfarbe → sechs Palettenfarben, dunkel → hell; die gewählte Farbe selbst ist Ton 3 (oder, wenn es darunter bzw.
    darüber nicht genug Palettenfarben gibt wie bei Schwarz und Weiß, der Ton, der übrig bleibt)"""
    L, C, H = lch(PLAB.get(base) or lab(base))
    darker = sum(1 for p in PLAB.values() if p[0] < L - 2); lighter = sum(1 for p in PLAB.values() if p[0] > L + 2)
    pos = min(3, darker)
    if lighter < 5 - pos: pos = 5 - lighter
    bL, bC, bH = SLCH[pos]
    # Helligkeitsabstände wie bei Rowan, gestaucht: dunkle Farben (Schwarz) bekommen gedämpfte Lichter, helle (Weiß, Platin)
    # weiche Schatten und Lichter bis knapp unter Weiß
    up = min(1.0, (99 - L) / max(1.0, SLCH[5][0] - bL), max(0.4, L / SLCH[3][0])) if pos < 5 else 1.0
    dn = min(1.0, (L - 2) / max(1.0, bL - SLCH[0][0])) if pos > 0 else 1.0
    T = []
    for li, ci, hi in SLCH:
        dh = max(-0.25, min(0.25, hi - bH)) * min(1.0, bC / max(C, 1.0))      # Licht leicht zum Gelb, Schatten zum Rot (wie Rowan)
        T.append((L + (li - bL) * (up if li > bL else dn), C * ci / max(bC, 1.0), H + dh))
    out = []
    for i, (l, c, h) in enumerate(T):
        if i == pos and base in PLAB: out.append(base); continue
        best, bd = None, 1e18
        for p, pl in PLAB.items():
            if p in out or p == base or (out and pl[0] <= PLAB[out[-1]][0] + 2): continue   # jeder Ton heller als der vorige
            if base in PLAB and (pl[0] >= L if i < pos else pl[0] <= L): continue          # Schatten dunkler, Lichter heller als die Farbe
            pL, pC, pH = lch(pl); dh = math.atan2(math.sin(pH - h), math.cos(pH - h))
            d = (pL - l) ** 2 + 0.35 * (pC - c) ** 2 + 2.5 * (2 * min(pC, c) * math.sin(dh / 2)) ** 2
            if d < bd: bd, best = d, p
        out.append(best or (out[-1] if out else base))
    return out

def table():
    """für index.json: Quelltöne, Verlauf je Palettenfarbe, Standardfarben"""
    return {'source': SOURCE, 'presets': [{'name': n, 'base': b} for n, b in PRESETS], 'ramps': {h: ramp(h) for h in PAL}}

if __name__ == '__main__':
    from PIL import Image
    im = Image.new('RGB', (6 * 16, len(PRESETS) * 16))
    for r, (n, b) in enumerate(PRESETS):
        for i, h in enumerate(ramp(b) if b else SOURCE): im.paste(rgb(h), (i * 16, r * 16, i * 16 + 16, r * 16 + 16))
    im.save(sys.argv[1]); print('Blatt:', sys.argv[1])
