# -*- coding: utf-8 -*-
"""Bibliothek des Karten-Editors:  python3 academy/tools/mapedit/build-library.py
Schreibt public/academy/assets/map/lib/thumbs.png + lib.json (Vorschaubilder aller Sprites für die Galerien, höchstens 72 px, Nachmittagsfassung)
und people.json (Figuren mit Sprite: Nummer, Name, ob ein 8-Wege-Charset da ist).
Die Vorschaubilder sind nur für die Galerien; die Karte selbst zeichnet der Editor aus den echten Blättern."""
import os, sys, json
from PIL import Image
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
MAP = os.path.join(root, 'public', 'academy', 'assets', 'map'); LIB = os.path.join(MAP, 'lib'); os.makedirs(LIB, exist_ok=True)
D = json.load(open(os.path.join(MAP, 'world.json'), encoding='utf-8'))
MAXS = 72; W = 2048
sheets = {}
def sheet(i):
    if i not in sheets:
        if len(sheets) > 3: sheets.pop(next(iter(sheets)))
        sheets[i] = Image.open(os.path.join(MAP, 'obj_%s.png' % D['sheets'][i]['id'])).convert('RGBA')
    return sheets[i]
items = []   # (idx, Bild)
order = sorted(range(len(D['names'])), key=lambda i: D['ometaP'][2][i][11])
for i in order:
    r = D['ometaP'][2][i]
    if not r or r[2] <= 0 or r[3] <= 0: continue
    im = sheet(r[11]).crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))
    s = min(1.0, MAXS / max(im.width, im.height))
    if s < 1: im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.BOX)
    items.append((i, im))
items.sort(key=lambda t: (-t[1].height, -t[1].width, t[0]))
x = y = shelf = 0; pos = {}
for i, im in items:
    if x + im.width > W: x = 0; y += shelf + 1; shelf = 0
    pos[i] = [x, y, im.width, im.height]; x += im.width + 1; shelf = max(shelf, im.height)
out = Image.new('RGBA', (W, y + shelf), (0, 0, 0, 0))
for i, im in items: out.paste(im, tuple(pos[i][:2]))
out.save(os.path.join(LIB, 'thumbs.png'), optimize=True)
json.dump({'w': W, 'h': out.height, 't': [pos.get(i, 0) for i in range(len(D['names']))]}, open(os.path.join(LIB, 'lib.json'), 'w', encoding='utf-8'), separators=(',', ':'))
# Figuren
A = os.path.join(root, 'public', 'academy', 'assets')
cast = json.load(open(os.path.join(root, 'academy', 'pa-data.json'), encoding='utf-8'))['cast']['CAST']
ids = sorted(f[:-4] for f in os.listdir(os.path.join(A, 'sprites')) if f.endswith('.png'))
cs = set(f[:-4] for f in os.listdir(os.path.join(A, 'charsets')) if f.endswith('.png'))
FASSUNGEN = {'saoirse_shark': 'Saoirse (Shark Costume)'}   # zweite Fassungen einer Figur: nur Sprites, kein eigener Eintrag in W.cast
ppl = []
for n in ids:
    c = cast.get(n) or {}
    im = Image.open(os.path.join(A, 'sprites', n + '.png'))
    ppl.append({'id': n, 'name': c.get('name') or FASSUNGEN.get(n) or n, 'cs': n in cs, 'w': im.width, 'h': im.height})
json.dump(ppl, open(os.path.join(LIB, 'people.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('Vorschaubilder:', len(items), 'auf', out.size, os.path.getsize(os.path.join(LIB, 'thumbs.png')) // 1024, 'KB; Figuren:', len(ppl))
