# -*- coding: utf-8 -*-
"""Prüft die Tileset-Blätter pixelgenau gegen die Gruppenblätter:  python3 academy/tools/mapedit/verify_tilesets.py [karte …]
Für jede Karte, jede Fassung und jedes Sprite im Tileset: Bildpunkte (und Schlagschatten) auf dem Tileset-Blatt == Bildpunkte auf dem Gruppenblatt;
dazu: jedes Sprite, das die Karte zeigt (objs und Zustände), steht im Tileset samt Begleitbildern."""
import sys, os, json
import numpy as np
from PIL import Image

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
MAP = os.path.join(root, 'public', 'academy', 'assets', 'map'); TS = os.path.join(MAP, 'ts')
D = json.load(open(os.path.join(MAP, 'world.json'), encoding='utf-8'))
PHASE = ['p0', 'p1', '', 'p3', 'p4']
cache = {}
def img(path):
    if path not in cache:
        if len(cache) > 12: cache.pop(next(iter(cache)))
        cache[path] = np.array(Image.open(path).convert('RGBA'))
    return cache[path]
def legacy(i, v):
    p = PHASE.index(v) if v in PHASE else 2
    return D['ometaP'][p][i]
bad = 0; checked = 0
ids = [a for a in sys.argv[1:]] or sorted(D['maps'])
for mid in ids:
    ts = json.load(open(os.path.join(TS, mid + '.json'), encoding='utf-8'))
    m = D['maps'][mid]
    used = set(o[0] for o in m['objs'])
    for st in (m.get('states') or {}).values():
        used |= set(o[0] for o in st.get('drop', []) + st.get('add', []))
    have = set(int(k) for k in next(iter(ts['rows'].values())))
    miss = [D['names'][i] for i in used - have]
    if miss: print('FEHLT in', mid, miss[:5]); bad += 1
    for v in (['p0', 'p1', '', 'p3', 'p4'] if ts['outdoor'] else ['', 'in_dusk', 'in_night']):
        sheet = img(os.path.join(TS, mid + ('_' + v if v else '') + '.png'))
        rows = ts['rows'].get(v) or ts['rows']['']
        for k, r in rows.items():
            i = int(k); L = legacy(i, v if v in PHASE else '')
            src = img(os.path.join(MAP, 'obj_' + D['sheets'][L[11]]['id'] + ('_' + v if v else '') + '.png'))
            a = src[L[1]:L[1] + L[3], L[0]:L[0] + L[2]]; b = sheet[r[1]:r[1] + r[3], r[0]:r[0] + r[2]]
            checked += 1
            if a.shape != b.shape or not np.array_equal(a, b): print('PIXEL', mid, v, D['names'][i]); bad += 1
            if L[13:] and L[13] and not v.startswith('in_'):    # Räume ohne Licht zeigen keine Schlagschatten (engine.js drawShadow)
                q = L[13]; q2 = r[13]
                a = src[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]; b = sheet[q2[1]:q2[1] + q2[3], q2[0]:q2[0] + q2[2]]
                if a.shape != b.shape or not np.array_equal(a, b): print('SCHATTEN', mid, v, D['names'][i]); bad += 1
print('geprüft:', checked, 'Sprites in', len(ids), 'Karten; Fehler:', bad)
sys.exit(1 if bad else 0)
