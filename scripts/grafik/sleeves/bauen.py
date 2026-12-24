# -*- coding: utf-8 -*-
"""Baut die Sleeves aus szenen.py:  python3 scripts/grafik/sleeves/bauen.py [ziel-ordner] [name …]
Quelle: Repo PixelPartiesSprites (mit `git lfs pull`), Pfad über SPRITES_DIR. Danach `python3 academy/tools/sleeves.py` (Vorschauen)."""
import json
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baukasten import fertig
from szenen import SZENEN

WURZEL = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
ZIEL = sys.argv[1] if len(sys.argv) > 1 else os.path.join(WURZEL, 'data', 'shop', 'sleeves')
with open(os.path.join(WURZEL, 'data', 'palette.json'), encoding='utf-8') as fh:
    PAL = [tuple(int(f['hex'][i:i + 2], 16) for i in (1, 3, 5)) for f in json.load(fh)['farben']]


def palette(hexwert):
    c = [int(hexwert[i:i + 2], 16) for i in (1, 3, 5)]
    return min(PAL, key=lambda p: 2 * (p[0] - c[0]) ** 2 + 4 * (p[1] - c[1]) ** 2 + 3 * (p[2] - c[2]) ** 2) + (255,)


for name in sys.argv[2:] or SZENEN:
    f, metall, stein = SZENEN[name]
    fertig(f(), metall, stein, palette).save(os.path.join(ZIEL, name + '.png'), optimize=True)
