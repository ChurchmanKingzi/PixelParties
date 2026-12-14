#!/usr/bin/env python3
"""Kartenmotive der Kampagne (76×51) in kleine Teil-Atlanten packen: geladen wird nur, was gerade zu sehen ist.

Aufruf (aus dem Repo-Wurzelverzeichnis):
    python3 academy/tools/card-chunks.py                      packt neu (nach Archetyp gruppiert), schreibt src/cards.json
    python3 academy/tools/card-chunks.py --add "<Karte>" <png>  neues/geändertes Motiv (genau 76×51) für eine Karte übernehmen

Ablage: public/academy/assets/cardart/<hash>.png, je 4 × 4 Motive à 76×51; in academy/src/cards.json steht je Karte
art = ["<hash>", Spalte, Zeile]. Der Dateiname ist der Inhalts-Hash, ein veralteter Teil-Atlas bleibt also nie im Browser-Cache
hängen. Gruppiert wird nach Archetyp (ein Deck, eine Sammlungsseite braucht so nur wenige Dateien), Karten ohne Archetyp
nach Kartentyp und Name. Liest die Motive aus den bisherigen Teil-Atlanten (oder, vor der Umstellung, aus den alten großen
Blättern assets/cards<n>.png mit art = [Blatt, Spalte, Zeile]) und räumt nicht mehr benutzte Dateien weg.
Danach: node academy/tools/build-game.js (kopiert cards.json nach public/academy/).
"""
import json, os, sys, hashlib
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import srcpath
SRC = srcpath.find('cards.json')
ASSETS = os.path.join(ROOT, 'public', 'academy', 'assets')
OUT = os.path.join(ASSETS, 'cardart')
CW, CH = 76, 51
COLS, ROWS = (int(v) for v in os.environ.get('PP_CHUNK', '4x4').split('x'))   # Größe nur zum Ausprobieren ändern

cards = json.load(open(SRC, encoding='utf-8'))
by_name = {c['n']: c for c in cards}

# ── Motive einsammeln ──
_open = {}
def sheet(art):
    f = os.path.join(ASSETS, 'cards%d.png' % art[0]) if isinstance(art[0], int) else os.path.join(OUT, art[0] + '.png')
    if f not in _open: _open[f] = Image.open(f).convert('RGBA')
    return _open[f]
cell = {}
for c in cards:
    a = c.get('art')
    if a: cell[c['n']] = sheet(a).crop((a[1] * CW, a[2] * CH, a[1] * CW + CW, a[2] * CH + CH))
args = sys.argv[1:]
while '--add' in args:
    k = args.index('--add'); name, png = args[k + 1], args[k + 2]; del args[k:k + 3]
    if name not in by_name: sys.exit('Karte nicht in src/cards.json: ' + name)
    im = Image.open(png).convert('RGBA')
    if im.size != (CW, CH): sys.exit('%s: %d×%d statt %d×%d' % (png, im.size[0], im.size[1], CW, CH))
    cell[name] = im

# ── gruppieren und packen ──
def group(n):
    c = by_name[n]
    return (0, c['ar'], n) if c.get('ar') else (1, c.get('t') or '', n)
names = sorted(cell, key=group)
groups = {}
for n in names: groups.setdefault(group(n)[:2], []).append(n)
per = COLS * ROWS
# höchstens 16 Motive und 256 Farben je Teil-Atlas (dann verlustfrei als Palettenbild, ~1,7 KB je Motiv statt ~4 KB als RGB)
ccols = {n: {c for _, c in cell[n].convert('RGB').getcolors(1 << 16)} for n in cell}
chunks, cur, cset = [], [], set()
def full(n): return len(cur) >= per or len(cset | ccols[n]) > 256
for g in sorted(groups):
    items = groups[g]
    if cur and (len(cur) + len(items) > per or len(cset.union(*(ccols[n] for n in items))) > 256):   # Gruppe nicht zerreißen, wenn sie passt
        chunks.append(cur); cur, cset = [], set()
    for n in items:
        if cur and full(n): chunks.append(cur); cur, cset = [], set()
        cur.append(n); cset |= ccols[n]
if cur: chunks.append(cur)

def paletted(im):
    """verlustfrei als Palettenbild (die Motive nutzen die Spiel-Palette, je Teil-Atlas weit unter 256 Farben)"""
    cols = im.getcolors(256)
    if cols is None: return im                                   # mehr als 256 Farben: bleibt RGB
    pal = sorted((c for _, c in cols), key=lambda c: (c[0] * 299 + c[1] * 587 + c[2] * 114, c)); idx = {bytes(c): i for i, c in enumerate(pal)}
    p = Image.new('P', im.size); p.putpalette([v for c in pal for v in c])
    raw = im.tobytes(); p.frombytes(bytes(idx[raw[i:i + 3]] for i in range(0, len(raw), 3)))
    return p

os.makedirs(OUT, exist_ok=True)
files = []
for ch in chunks:
    im = Image.new('RGB', (COLS * CW, ((len(ch) + COLS - 1) // COLS) * CH), (0, 0, 0))
    for i, n in enumerate(ch): im.paste(cell[n].convert('RGB'), ((i % COLS) * CW, (i // COLS) * CH))
    tmp = os.path.join(OUT, '_neu.png'); paletted(im).save(tmp, optimize=True)
    stem = hashlib.sha1(open(tmp, 'rb').read()).hexdigest()[:12]
    os.replace(tmp, os.path.join(OUT, stem + '.png')); files.append(stem + '.png')
    for i, n in enumerate(ch): by_name[n]['art'] = [stem, i % COLS, i // COLS]
with open(SRC, 'w', encoding='utf-8') as fh:
    fh.write(json.dumps(cards, ensure_ascii=False, separators=(',', ':')))
for f in os.listdir(OUT):
    if f.endswith('.png') and f not in files: os.remove(os.path.join(OUT, f))
old = [f for f in os.listdir(ASSETS) if f.startswith('cards') and f.endswith('.png') and f[5:-4].isdigit()]
for f in old: os.remove(os.path.join(ASSETS, f))
sz = sorted(os.path.getsize(os.path.join(OUT, f)) for f in files)
print('cardart/: %d Motive in %d Teil-Atlanten (Median %d KB, größter %d KB)%s' % (
    len(cell), len(files), sz[len(sz) // 2] // 1024, sz[-1] // 1024, ', alte Blätter entfernt: ' + ' '.join(old) if old else ''))
