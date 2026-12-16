# -*- coding: utf-8 -*-
"""Setzt die Tileset-Blätter zusammen (Aufträge von build-tilesets.js): jedes Stück wird pixelgenau aus dem Gruppenblatt kopiert."""
import sys, json, os
from PIL import Image

job = json.load(open(sys.argv[1], encoding='utf-8'))
src, out = job['src'], job['out']
cache = {}

def sheet(f):
    if f not in cache:
        if len(cache) >= 6:
            cache.pop(next(iter(cache)))
        cache[f] = Image.open(os.path.join(src, f)).convert('RGBA')
    return cache[f]

# Aufträge nach Quelldatei gruppiert abarbeiten ist nicht nötig: höchstens 6 Blätter im Speicher, die Karten sind klein
for n, j in enumerate(job['jobs']):
    im = Image.new('RGBA', (j['w'], j['h']), (0, 0, 0, 0))
    for b in j['blits']:
        x, y, w, h = b['src']
        im.paste(sheet(b['file']).crop((x, y, x + w, y + h)), tuple(b['dst']))
    im.save(os.path.join(out, j['file']), optimize=True)
print('Blätter geschrieben:', len(job['jobs']))
