# Sleeves als Sammelobjekte der Academy: backt aus den Shop-Sleeves (data/shop/sleeves/<id>.png, 750×1050) kleine Pixel-Vorschauen
# (30×42, Flächenmittel, auf die Palette data/palette.json gerastet, Lab-Abstand) nach public/academy/assets/sleeves/<id>.png
# und schreibt den Katalog src/sleeves-data.js (window.PPSleeves = [{ id, name }]). Nur käufliche Shop-Sleeves: die Gegner-Sleeves
# (data/shop/cpu-sleeves.json) sind Trophäen des Hauptspiels. Die Oberfläche zeigt die Vorschau ganzzahlig vergrößert (pixelated).
#   python3 tools/sleeves.py [/pfad/zum/repo]     (ändert nur, was fehlt oder neuer ist als die Quelle)
import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..'))
SHOP = os.path.join(ROOT, 'data', 'shop')
OUT = os.path.join(ROOT, 'public', 'academy', 'assets', 'sleeves')
SRC = os.path.join(ROOT, 'academy', 'src')
W, H = 30, 42

def lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

pal = np.array([[int(f['hex'][i:i + 2], 16) for i in (1, 3, 5)] for f in json.load(open(os.path.join(ROOT, 'data', 'palette.json'), encoding='utf-8'))['farben']], float)
pal_lab = lab(pal)
names = {s['id']: s['name'] for s in json.load(open(os.path.join(SHOP, 'sleeve-names.json'), encoding='utf-8'))['sleeves']}
cpu = {s['id'] for s in json.load(open(os.path.join(SHOP, 'cpu-sleeves.json'), encoding='utf-8'))['sleeves']}
os.makedirs(OUT, exist_ok=True)
cat, made = [], 0
for f in sorted(os.listdir(os.path.join(SHOP, 'sleeves'))):
    if not f.endswith('.png'): continue
    sid = f[:-4]
    if sid in cpu: continue
    name = names.get(sid) or sid.replace('-', ' ').title()
    cat.append({'id': sid, 'name': name})
    src, dst = os.path.join(SHOP, 'sleeves', f), os.path.join(OUT, f)
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): continue
    im = Image.open(src).convert('RGBA').resize((W, H), Image.BOX)
    a = np.asarray(im, float)
    idx = ((lab(a[..., :3])[..., None, :] - pal_lab[None, None]) ** 2).sum(-1).argmin(-1)
    rgb = pal[idx].astype(np.uint8)
    alpha = np.where(a[..., 3] >= 128, 255, 0).astype(np.uint8)
    Image.fromarray(np.dstack([rgb, alpha]), 'RGBA').save(dst, optimize=True)
    made += 1
for f in os.listdir(OUT):
    if f[:-4] not in {c['id'] for c in cat}: os.remove(os.path.join(OUT, f))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import srcpath
with open(srcpath.find('sleeves-data.js'), 'w', encoding='utf-8') as fh:
    fh.write('// ERZEUGT von tools/sleeves.py – nicht von Hand ändern. Sleeves, die man in der Academy sammeln kann (Vorschau: assets/sleeves/<id>.png).\n')
    fh.write('window.PPSleeves = ' + json.dumps(cat, ensure_ascii=False) + ';\n')
print('Sleeves: %d im Katalog, %d Vorschauen neu gebacken' % (len(cat), made))
