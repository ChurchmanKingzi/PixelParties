#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Packt die Kartenkunst fuer den dynamischen Karten-Renderer (public/card-render.js).

    python scripts/grafik/build-card-art.py

Quelle:  data/card-art/index.json          Karte/Skin -> { id, kind }
         data/card-art/native/<id>.png     Kunst im NATIVEN Pixelraster (meist 76x51 Pixel)
Ziel:    public/cardgen/chunks/<hash>.png    kleine Teil-Atlanten (~16 Bilder, nach Archetyp gruppiert) + art-chunks.json:
                                           das laedt der Browser (card-render.js), jeweils nur den Chunk der gezeichneten Karte
         public/cardgen/art.png + art.json Atlas aller nativen Kunstbilder in EINER Datei (13 MB) — nur fuer Werkzeuge auf dem
                                           Server (Bot, card-images.js, scripts/), nicht fuer den Browser
         public/cardgen/art/<id>.webp      Kunst, die kein sauberes Pixelraster hat (kind "b", Vollaufloesung,
                                           wird von Hand dort abgelegt und nur bei Bedarf geladen)

Der Renderer streckt die native Kunst per nearest neighbour auf das Bildfeld der Karte (610x400, bei Vollbild-
Helden 750x1050) — dieselbe Streckung wie im Karten-Template. Neue Karte: PNG im nativen Raster nach
data/card-art/native/<id>.png legen, in index.json eintragen ("<Kartenname>": {"id": "<id>", "kind": "a"}),
Skript laufen lassen.
"""
import json, os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = os.path.join(ROOT, 'data', 'card-art')
OUT = os.path.join(ROOT, 'public', 'cardgen')
index = json.load(open(os.path.join(SRC, 'index.json'), encoding='utf-8'))

native = {}      # id -> Image
for key, e in index.items():
    if e['kind'] == 'a' and e['id'] not in native:
        p = os.path.join(SRC, 'native', e['id'] + '.png')
        if not os.path.exists(p): sys.exit('fehlt: ' + p)
        native[e['id']] = Image.open(p).convert('RGB')
    elif e['kind'] == 'b':
        p = os.path.join(OUT, 'art', e['id'] + '.webp')
        if not os.path.exists(p): sys.exit('fehlt: ' + p)

# Regalpacking, Breite 2048, hoechste zuerst
W = 2048
ids = sorted(native, key=lambda i: (-native[i].height, -native[i].width, i))
x = y = rowh = 0
rect = {}
for i in ids:
    im = native[i]
    if x + im.width > W:
        x = 0; y += rowh; rowh = 0
    rect[i] = [x, y, im.width, im.height]
    x += im.width; rowh = max(rowh, im.height)
H = y + rowh
atlas = Image.new('RGB', (W, H), (0, 0, 0))
for i, (rx, ry, rw, rh) in rect.items():
    atlas.paste(native[i], (rx, ry))
os.makedirs(OUT, exist_ok=True)
atlas.save(os.path.join(OUT, 'art.png'), optimize=True)

art = {'atlas': 'art.png', 'size': [W, H], 'a': {}, 'b': {}}
for key, e in sorted(index.items()):
    if e['kind'] == 'a': art['a'][key] = rect[e['id']]
    else: art['b'][key] = e['id'] + '.webp'
with open(os.path.join(OUT, 'art.json'), 'w', encoding='utf-8') as fh:
    json.dump(art, fh, ensure_ascii=False, separators=(',', ':'))

# ── Chunks fuer den Browser: kleine Teil-Atlanten, geladen erst wenn eine Karte daraus gezeichnet wird ──
# Der grosse Atlas art.png bleibt fuer Werkzeuge auf dem Server (Bot, card-images.js, scripts/), der Browser laedt ihn nicht mehr:
# vor der ersten Karte 13 MB laden und entpacken liess das Kartenladen haengen. Gruppiert nach Archetyp (ein Deck braucht so nur
# wenige Chunks; Skins beim Archetyp ihres Helden), Karten ohne Archetyp nach Kartentyp. Dateiname = Inhalts-Hash, ein veralteter
# Chunk kann also nie im Browser-Cache haengen bleiben.
import hashlib
CHUNK_AREA = 16 * 76 * 51          # ~16 normale Kunstbilder je Chunk (~150 KB)
CHUNK_W = 4 * 76
cards = json.load(open(os.path.join(ROOT, 'data', 'cards.json'), encoding='utf-8'))
by_name = {c['name']: c for c in cards}
skin_hero = {}
try:
    for hero, skins in json.load(open(os.path.join(ROOT, 'data', 'skins.json'), encoding='utf-8')).items():
        for sk in skins: skin_hero[sk] = hero
except (OSError, ValueError): pass
def group_of(key):
    c = by_name.get(skin_hero.get(key[5:], '') if key.startswith('skin/') else key)
    if c and c.get('archetype'): return (0, c['archetype'])
    if c: return (1, c.get('cardType') or '', c.get('subtype') or '')
    return (2, '')
gid = {}
for key, e in sorted(index.items()):
    if e['kind'] == 'a': gid.setdefault(e['id'], (group_of(key), key))
groups = {}
for i, (g, key) in gid.items(): groups.setdefault(g, []).append((key, i))
chunks, cur, area = [], [], 0
for g in sorted(groups):
    items = [i for _, i in sorted(groups[g])]
    ga = sum(native[i].width * native[i].height for i in items)
    if cur and area + ga > CHUNK_AREA: chunks.append(cur); cur, area = [], 0      # Gruppe nicht zerreissen, wenn sie passt
    for i in items:
        ia = native[i].width * native[i].height
        if cur and area + ia > CHUNK_AREA: chunks.append(cur); cur, area = [], 0
        cur.append(i); area += ia
if cur: chunks.append(cur)
CDIR = os.path.join(OUT, 'chunks')
os.makedirs(CDIR, exist_ok=True)
crect, files = {}, []
for k, ids_ in enumerate(chunks):
    ids_ = sorted(ids_, key=lambda i: (-native[i].height, -native[i].width, i))
    x = y = rowh = 0; r = {}
    for i in ids_:
        im = native[i]
        if x + im.width > CHUNK_W: x = 0; y += rowh; rowh = 0
        r[i] = (x, y, im.width, im.height); x += im.width; rowh = max(rowh, im.height)
    ch = Image.new('RGB', (CHUNK_W, y + rowh), (0, 0, 0))
    for i, (rx, ry, rw, rh) in r.items(): ch.paste(native[i], (rx, ry))
    tmp = os.path.join(CDIR, '_neu.png'); ch.save(tmp, optimize=True)
    name = hashlib.sha1(open(tmp, 'rb').read()).hexdigest()[:12] + '.png'
    os.replace(tmp, os.path.join(CDIR, name)); files.append(name)
    for i, (rx, ry, rw, rh) in r.items(): crect[i] = [k, rx, ry, rw, rh]
art_c = {'chunks': files, 'a': {}, 'b': art['b']}
for key, e in sorted(index.items()):
    if e['kind'] == 'a': art_c['a'][key] = crect[e['id']]
with open(os.path.join(OUT, 'art-chunks.json'), 'w', encoding='utf-8') as fh:
    json.dump(art_c, fh, ensure_ascii=False, separators=(',', ':'))
for f in os.listdir(CDIR):
    if f.endswith('.png') and f not in files: os.remove(os.path.join(CDIR, f))
sizes = sorted(os.path.getsize(os.path.join(CDIR, f)) for f in files)
print('chunks/: %d Teil-Atlanten, Median %d KB, groesster %d KB' % (len(files), sizes[len(sizes) // 2] // 1024, sizes[-1] // 1024))

# Vollaufloesungs-Dateien, auf die kein Eintrag mehr zeigt, aufraeumen
used = {e['id'] + '.webp' for e in index.values() if e['kind'] == 'b'}
adir = os.path.join(OUT, 'art')
stale = [f for f in os.listdir(adir) if f.endswith('.webp') and f not in used] if os.path.isdir(adir) else []
for f in stale: os.remove(os.path.join(adir, f))
print('art.png %dx%d (%d KB), %d Kunstbilder im Atlas, %d in Vollaufloesung' % (
    W, H, os.path.getsize(os.path.join(OUT, 'art.png')) // 1024, len(art['a']), len(art['b'])))
if stale: print('%d nicht mehr benoetigte Vollaufloesungs-Dateien entfernt' % len(stale))
